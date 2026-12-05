export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  brokerage: string;
  notifyOnCopy: boolean;
  role: AppRole | string;
  permissions: string[];
};
