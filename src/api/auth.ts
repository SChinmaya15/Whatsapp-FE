import { httpPost } from "./http";

interface LoginResponse {
  token: string;
  email?: string;
  userId?: string;
  tenantId?: string;
  expiresAt?: string;
}

interface RegisterTenantRequest {
  name: string;
  domain?: string;
  description?: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerFirstName?: string;
  ownerLastName?: string;
}

interface RegisterTenantResponse {
  success: boolean;
  userId?: string;
  tenantId?: string;
  email?: string;
  message?: string;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  return httpPost(`/api/auth/login`, { email, password });
}

export async function registerTenant(data: RegisterTenantRequest): Promise<RegisterTenantResponse> {
  return httpPost(`/api/auth/register/tenant`, data);
}

