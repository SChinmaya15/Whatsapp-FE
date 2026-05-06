import { httpGet, httpPost, httpDelete } from "./http";

export interface ConnectionStatus {
  isConnected: boolean;
  wabaId?: string;
  businessAccountId?: string;
}

export async function checkConnectionStatus() {
  return httpGet<{ data: ConnectionStatus }>(`/api/whatsapp/connection-status`);
}

export async function fetchBusinessDetails() {
  return httpGet<{ data: any }>(`/api/whatsapp/business-details`);
}

export async function fetchPhoneNumberStatus() {
  return httpGet<{ data: any[] }>(`/api/whatsapp/phone-status`);
}

export async function getPermanentToken(payload: { code: string }) {
  return httpPost<{ access_token: string }>(`/api/whatsapp/get-permanent-token`, payload);
}

export async function updateWabaTokenDetails(payload: { accessToken: string }) {
  return httpPost(`/api/whatsapp/update-token`, payload);
}

export async function updateWabaBusinessDetails(payload: {
  businessAccountId: string;
  phoneNumberId: string;
  wabaId: string;
  businessProfile?: any;
}) {
  return httpPost(`/api/whatsapp/update-business`, payload);
}

export async function registerPhoneNumber(payload: { pin: string }) {
  return httpPost(`/api/whatsapp/register-phone`, payload);
}

export async function submitBusinessVerification(payload: {
  category: string;
  description: string;
  name: string;
  phoneNumber: string;
}) {
  return httpPost(`/api/whatsapp/verify-business`, payload);
}

export async function deleteWhatsappConnection() {
  return httpDelete(`/api/whatsapp/delete-config`);
}
