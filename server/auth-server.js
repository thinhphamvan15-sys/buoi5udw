import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const scrypt = promisify(scryptCallback);
const sessionCookie = "letters_session";
const sessionDurationSeconds = 60 * 60 * 24 * 7;
const bodyLimitBytes = 16 * 1024;
const passwordLengthBytesMax = 128;
const rateLimitWindowMs = 60 * 1000;
const rateLimitMaxRequests = 12;
const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const defaultDatabasePath = join(projectRoot, "server", "data", "auth.sqlite");
const webRoot = resolve(projectRoot, "dist");
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function hashPassword(password, salt) {
  return scrypt(password, salt, 64);
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function sendJson(response, status, value, headers = {}) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    ...headers,
  });
  response.end(JSON.stringify(value));
}

function readCookie(request, name) {
  const cookies = request.headers.cookie?.split(";") || [];
  const entry = cookies.find((cookie) => cookie.trim().startsWith(`${name}=`));
  return entry ? entry.trim().slice(name.length + 1) : "";
}

async function readJsonBody(request) {
  if (!request.headers["content-type"]?.includes("application/json")) {
    throw new HttpError(415, "Yêu cầu phải có định dạng JSON.");
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > bodyLimitBytes) {
      throw new HttpError(413, "Dữ liệu gửi lên quá lớn.");
    }
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Dữ liệu gửi lên không hợp lệ.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Dữ liệu gửi lên phải là một đối tượng JSON.");
  }
  return body;
}

function createSession(db, userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + sessionDurationSeconds * 1000;
  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
  ).run(hashToken(token), userId, expiresAt);
  return token;
}

function cookieOptions() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionDurationSeconds}${secure}`;
}

function createAuthServer({
  databasePath = process.env.AUTH_DB_PATH || defaultDatabasePath,
} = {}) {
  mkdirSync(resolve(databasePath, ".."), { recursive: true });
  const db = new DatabaseSync(databasePath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expires_at ON sessions(expires_at);
  `);

  const requestsByIp = new Map();
  const server = createServer(async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    response.setHeader("X-Frame-Options", "DENY");

    try {
      const url = new URL(request.url, "http://localhost");
      if (url.pathname.startsWith("/api/")) {
        await handleApiRequest(request, response, url, db, requestsByIp);
      } else if (request.method === "GET" || request.method === "HEAD") {
        serveFrontend(request, response, url.pathname);
      } else {
        sendJson(response, 404, { error: "Không tìm thấy trang." });
      }
    } catch (error) {
      if (response.headersSent) {
        response.destroy();
        return;
      }
      if (error instanceof HttpError) {
        sendJson(response, error.status, { error: error.message });
        return;
      }
      console.error("Authentication server error:", error);
      sendJson(response, 500, { error: "Đã xảy ra lỗi máy chủ." });
    }
  });
  server.on("close", () => db.close());
  return server;
}

async function handleApiRequest(request, response, url, db, requestsByIp) {
  if (request.method === "GET" && url.pathname === "/api/auth/me") {
    const token = readCookie(request, sessionCookie);
    if (!token) {
      sendJson(response, 200, { user: null });
      return;
    }

    const session = db.prepare(`
      SELECT users.id, users.name, users.email
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashToken(token), Date.now());
    if (!session) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
      sendJson(response, 200, { user: null });
      return;
    }

    sendJson(response, 200, { user: publicUser(session) });
    return;
  }

  if (
    request.method === "POST" &&
    ["/api/auth/register", "/api/auth/login", "/api/auth/logout"].includes(url.pathname)
  ) {
    enforceRateLimit(request, requestsByIp);
  }

  if (request.method === "POST" && url.pathname === "/api/auth/register") {
    const body = await readJsonBody(request);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || name.length > 40) {
      throw new HttpError(400, "Tên hiển thị phải có từ 1 đến 40 ký tự.");
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(400, "Vui lòng nhập email hợp lệ.");
    }
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > passwordLengthBytesMax) {
      throw new HttpError(400, "Mật khẩu phải có ít nhất 8 ký tự và tối đa 128 byte.");
    }

    if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) {
      throw new HttpError(409, "Email này đã được đăng ký.");
    }

    const id = randomUUID();
    const salt = randomBytes(16);
    const passwordHash = await hashPassword(password, salt);
    const registration = db.prepare(`
      INSERT INTO users (id, name, email, password_salt, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(email) DO NOTHING
    `).run(id, name, email, salt.toString("hex"), passwordHash.toString("hex"), Date.now());
    if (registration.changes === 0) {
      throw new HttpError(409, "Email này đã được đăng ký.");
    }
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
    const token = createSession(db, id);
    sendJson(response, 201, { user: { id, name, email } }, {
      "Set-Cookie": `${sessionCookie}=${token}; ${cookieOptions()}`,
    });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/auth/login") {
    const body = await readJsonBody(request);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (user && Buffer.byteLength(password, "utf8") <= passwordLengthBytesMax) {
      const actualHash = await hashPassword(password, Buffer.from(user.password_salt, "hex"));
      const expectedHash = Buffer.from(user.password_hash, "hex");
      if (timingSafeEqual(actualHash, expectedHash)) {
        db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
        const token = createSession(db, user.id);
        sendJson(response, 200, { user: publicUser(user) }, {
          "Set-Cookie": `${sessionCookie}=${token}; ${cookieOptions()}`,
        });
        return;
      }
    }

    throw new HttpError(401, "Email hoặc mật khẩu không chính xác.");
  }

  if (request.method === "POST" && url.pathname === "/api/auth/logout") {
    const token = readCookie(request, sessionCookie);
    if (token) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    }
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    sendJson(response, 200, { message: "Đã đăng xuất." }, {
      "Set-Cookie": `${sessionCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`,
    });
    return;
  }

  sendJson(response, 404, { error: "Không tìm thấy API." });
}

function enforceRateLimit(request, requestsByIp) {
  const now = Date.now();
  const key = request.socket.remoteAddress || "unknown";
  const record = requestsByIp.get(key);
  if (!record || now - record.startedAt >= rateLimitWindowMs) {
    requestsByIp.set(key, { startedAt: now, count: 1 });
    return;
  }
  if (record.count >= rateLimitMaxRequests) {
    throw new HttpError(429, "Bạn thao tác quá nhanh. Vui lòng thử lại sau một phút.");
  }
  record.count += 1;
}

function serveFrontend(request, response, pathname) {
  let filePath = webRoot;
  if (statSafe(webRoot)) {
    const decodedPath = decodeURIComponent(pathname);
    filePath = resolve(webRoot, `.${decodedPath}`);
    if (filePath !== webRoot && !filePath.startsWith(`${webRoot}${sep}`)) {
      sendJson(response, 400, { error: "Đường dẫn không hợp lệ." });
      return;
    }

    if (!statSafe(filePath)?.isFile()) filePath = join(webRoot, "index.html");
  } else {
    sendJson(response, 503, { error: "Chạy npm run build trước khi khởi động máy chủ." });
    return;
  }

  try {
    const content = readFileSync(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch {
    sendJson(response, 404, { error: "Không tìm thấy trang." });
  }
}

function statSafe(path) {
  try {
    return statSync(path);
  } catch {
    return null;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3001;
  const server = createAuthServer();
  server.listen(port, process.env.HOST || "127.0.0.1", () => {
    console.log(`Letters Social API listening on http://127.0.0.1:${port}`);
  });
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => server.close());
  }
}

export { createAuthServer };
