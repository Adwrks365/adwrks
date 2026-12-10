import { getAgencyDataLane } from "./agency-lane";

export function isAgencyAdminRecoveryRole(role: string | null | undefined): boolean {
  return role === "admin" || role === "manager";
}

export function adminProfileMatchesDeploymentLane(profileEnvLane: string | null | undefined): boolean {
  const deployment = getAgencyDataLane();
  const lane =
    profileEnvLane === "preview" ? "preview" : profileEnvLane === "prod" ? "prod" : null;
  if (!lane) return false;
  return lane === deployment;
}