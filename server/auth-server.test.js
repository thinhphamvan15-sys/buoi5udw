import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { createAuthServer } from "./auth-server.js";

const temporaryDirectories = [];

async function startTestServer() {
  const directory = await mkdtemp(join(tmpdir(), "letters-social-auth-"));
  temporaryDirectories.push(directory);
  const server = createAuthServer({ databasePath: join(directory, "auth.sqlite") });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

async function postJson(baseUrl, route, body, cookie) {
  return fetch(`${baseUrl}${route}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

test("registers an account, authenticates the session, and logs out", async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const registration = await postJson(baseUrl, "/api/auth/register", {
    name: "Test User",
    email: "  test@example.com ",
    password: "correct horse battery",
  });
  assert.equal(registration.status, 201);
  assert.match(registration.headers.get("set-cookie"), /HttpOnly/);
  const { user } = await registration.json();
  assert.deepEqual(
    { name: user.name, email: user.email },
    { name: "Test User", email: "test@example.com" },
  );
  const cookie = registration.headers.get("set-cookie").split(";")[0];

  const duplicate = await postJson(baseUrl, "/api/auth/register", {
    name: "Test User",
    email: "TEST@EXAMPLE.COM",
    password: "correct horse battery",
  });
  assert.equal(duplicate.status, 409);

  const session = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: cookie },
  });
  assert.equal(session.status, 200);
  assert.equal((await session.json()).user.id, user.id);

  const badLogin = await postJson(baseUrl, "/api/auth/login", {
    email: "test@example.com",
    password: "wrong password",
  });
  assert.equal(badLogin.status, 401);

  const logout = await postJson(baseUrl, "/api/auth/logout", {}, cookie);
  assert.equal(logout.status, 200);
  const login = await postJson(baseUrl, "/api/auth/login", {
    email: "TEST@example.com",
    password: "correct horse battery",
  });
  assert.equal(login.status, 200);
  assert.equal((await login.json()).user.id, user.id);
  const loginCookie = login.headers.get("set-cookie").split(";")[0];
  const loginSession = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: loginCookie },
  });
  assert.equal(loginSession.status, 200);

  await postJson(baseUrl, "/api/auth/logout", {}, loginCookie);
  const expiredSession = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: loginCookie },
  });
  assert.equal(expiredSession.status, 200);
  assert.equal((await expiredSession.json()).user, null);
});

test("rejects weak passwords and malformed email addresses", async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const weakPassword = await postJson(baseUrl, "/api/auth/register", {
    name: "Test User",
    email: "test@example.com",
    password: "short",
  });
  assert.equal(weakPassword.status, 400);

  const malformedEmail = await postJson(baseUrl, "/api/auth/register", {
    name: "Test User",
    email: "not-an-email",
    password: "correct horse battery",
  });
  assert.equal(malformedEmail.status, 400);

  const invalidBody = await postJson(baseUrl, "/api/auth/register", null);
  assert.equal(invalidBody.status, 400);
});

test("allows two accounts to become friends and exchange messages", async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const register = (name, email) =>
    postJson(baseUrl, "/api/auth/register", {
      name,
      email,
      password: "correct horse battery",
    });

  const firstResponse = await register("First User", "first@example.com");
  const secondResponse = await register("Second User", "second@example.com");
  const first = await firstResponse.json();
  const second = await secondResponse.json();
  const firstCookie = firstResponse.headers.get("set-cookie").split(";")[0];
  const secondCookie = secondResponse.headers.get("set-cookie").split(";")[0];

  const requestResponse = await postJson(
    baseUrl,
    "/api/social/friendships",
    { targetId: second.user.id, action: "request" },
    firstCookie,
  );
  assert.equal(requestResponse.status, 200);

  const secondStateResponse = await fetch(`${baseUrl}/api/social/state`, {
    headers: { Cookie: secondCookie },
  });
  const secondState = await secondStateResponse.json();
  assert.equal(
    secondState.people.find((person) => person.id === first.user.id)?.status,
    "pending_in",
  );

  const acceptResponse = await postJson(
    baseUrl,
    "/api/social/friendships",
    { targetId: first.user.id, action: "request" },
    secondCookie,
  );
  assert.equal(acceptResponse.status, 200);

  const messageResponse = await postJson(
    baseUrl,
    "/api/social/messages",
    { targetId: second.user.id, text: "Xin chào!" },
    firstCookie,
  );
  assert.equal(messageResponse.status, 201);

  const refreshedResponse = await fetch(`${baseUrl}/api/social/state`, {
    headers: { Cookie: secondCookie },
  });
  const refreshed = await refreshedResponse.json();
  assert.equal(
    refreshed.people.find((person) => person.id === first.user.id)?.status,
    "friend",
  );
  assert.equal(refreshed.conversations[first.user.id][0].text, "Xin chào!");
});

after(async () => {
  await Promise.all(
    temporaryDirectories.map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});
