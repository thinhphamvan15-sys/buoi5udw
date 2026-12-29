async function socialRequest(path, body) {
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

export function getSocialState() {
  return socialRequest("/api/social/state");
}

export function updateFriendship(targetId, action) {
  return socialRequest("/api/social/friendships", { targetId, action });
}

export function sendSocialMessage(targetId, text, image = "") {
  return socialRequest("/api/social/messages", { targetId, text, image });
}
