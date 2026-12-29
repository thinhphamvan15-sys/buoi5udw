async function request(path, body) {
  const response = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    credentials: "same-origin",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || "Yêu cầu không thành công.");
    error.status = response.status;
    throw error;
  }
  return result;
}

export async function getCurrentUser() {
  try {
    return (await request("/api/auth/me")).user;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function registerAccount(credentials) {
  return (await request("/api/auth/register", credentials)).user;
}

export async function loginAccount(credentials) {
  return (await request("/api/auth/login", credentials)).user;
}

export async function logoutAccount() {
  await request("/api/auth/logout", {});
}
