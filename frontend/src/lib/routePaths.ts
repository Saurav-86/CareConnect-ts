import type { Role } from "../types/api";

export const roleHome: Record<Role, string> = {
  CUSTOMER: "/home",
  VENDOR: "/caregiver/verification/identity",
  ADMIN: "/admin/verification",
};

export function getRoleHome(role: Role): string {
  return roleHome[role];
}
