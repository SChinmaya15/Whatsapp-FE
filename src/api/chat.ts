import { httpGet, httpPost } from "./http";

export async function sendMessage(to: string, message: string) {
  return httpPost(`/api/chat/send`, { to, message });
}

export async function getHistory(userPhone: string) {
  return httpGet(`/api/chat/history/${encodeURIComponent(userPhone)}`);
}

export async function getChats() {
  return httpGet(`/api/chats`);
}