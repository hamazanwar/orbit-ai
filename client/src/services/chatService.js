const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });

export const authRequest = async (path, body) => {
  const response = await fetch(`${API_BASE}/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Authentication failed.");
  return data;
};

export const getChats = async (token) => {
  const response = await fetch(`${API_BASE}/chat`, { headers: authHeaders(token) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Could not load chat history.");
  return data.chats || [];
};

export const getChatMessages = async (chatId, token) => {
  const response = await fetch(`${API_BASE}/chat/${chatId}`, { headers: authHeaders(token) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Could not open this conversation.");
  return data;
};

export const sendChatMessage = async (message, chatId, token, onChunk, onChatId, signal) => {
  const response = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream", ...authHeaders(token) },
    body: JSON.stringify({ message, chatId }),
    signal,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to get AI response.");
  }

  const newChatId = response.headers.get("X-Chat-Id");
  if (newChatId) onChatId?.(newChatId);
  if (!response.body) throw new Error("Streaming is not supported by this browser.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";
      for (const event of events) {
        const lines = event.split("\n");
        const type = lines.find((line) => line.startsWith("event:"))?.slice(6).trim() || "message";
        const dataLine = lines.find((line) => line.startsWith("data:"))?.slice(5).trim();
        if (!dataLine) continue;
        const data = JSON.parse(dataLine);
        if (type === "message" && data.text) onChunk(data.text);
        if (type === "error") throw new Error(data.message || "Response generation failed.");
      }
    }
  } finally {
    reader.releaseLock();
  }
};
