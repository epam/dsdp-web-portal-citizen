import { ServiceRole } from 'api/cms';
import { BUSINESS_ROLE_BASE, BUSINESS_ROLES } from 'constants/roles';

// Roles unknown to the portal (e.g. non-business roles added in CMS) are skipped, no tag is shown for them
export function getBaseBusinessRoles(roles: ServiceRole[]): BUSINESS_ROLES[] {
  const baseRoles = roles
    .map((r) => BUSINESS_ROLE_BASE[r.role as BUSINESS_ROLES])
    .filter(Boolean);
  return Array.from(new Set(baseRoles));
}
