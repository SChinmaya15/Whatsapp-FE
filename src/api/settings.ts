import { httpGet, httpPut, httpPost } from "./http";

export interface BasicSettings {
  agencyName: string;
  agencyCode: string;
  maxUsers: number | string;
}

export interface CustomerPayload {
  name: string;
  email?: string;
  phone?: string;
  source?: string;
  tenantId?: string;
  customerId?: string;
}

export async function getBasicSettings() {
  return httpGet<BasicSettings>(`/api/settings/basic`);
}

export async function updateBasicSettings(payload: BasicSettings) {
  return httpPut<BasicSettings>(`/api/settings/basic`, payload);
}

export async function getCustomers() {
  return httpGet(`/api/settings/customers`);
}

export async function addCustomer(payload: CustomerPayload) {
  return httpPost(`/api/settings/customers`, payload);
}

export async function importCustomers(customers: CustomerPayload[]) {
  return httpPost(`/api/settings/customers/import`, customers);
}

export interface TenantUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

export async function getUsers() {
  return httpGet<TenantUser[]>(`/api/settings/users`);
}

