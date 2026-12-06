// Browser side: talks only to our own Netlify Function at /api/chat. No API key here.
const PASSWORD_KEY = "experts21-access-password";

export const getPassword = () => localStorage.getItem(PASSWORD_KEY) || "";
export const setPassword = (p) => localStorage.setItem(PASSWORD_KEY, p);

export class AuthError extends Error {}

async function post(body, signal) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", "x-access-password": getPassword() },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      msg = (await res.json()).error || msg;
    } catch {}
    if (res.status === 401) throw new AuthError(msg);
    if (res.status === 404) msg = "The /api/chat function was not found. Run with `netlify dev` locally, or deploy to Netlify.";
    throw new Error(msg);
  }
  return res;
}

// Streams plain text; calls onText with the full text so far.
export async function streamText(body, onText, signal) {
  const res = await post(body, signal);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  text += decoder.decode();
  onText(text);
  return text;
}

export async function postJson(body, signal) {
  const res = await post(body, signal);
  return res.json();
}
