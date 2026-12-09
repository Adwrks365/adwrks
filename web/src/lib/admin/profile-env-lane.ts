import { getAgencyDataLane } from "./agency-lane";

export function adminProfileMatchesDeploymentLane(profileEnvLane: string | null | undefined): boolean {
  const deployment = getAgencyDataLane();
  const lane = profileEnvLane === "preview" ? "preview" : "prod";
  return lane === deployment;
}