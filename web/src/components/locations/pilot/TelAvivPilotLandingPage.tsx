import type { LocationView } from "@/lib/pages/locations/registry";
import { getTelAvivPilotPageContent } from "@/lib/pages/locations/pilot/tel-aviv-pilot-content";
import { LocationPilotLandingPage } from "./LocationPilotLandingPage";

type TelAvivPilotLandingPageProps = {
  view: LocationView;
};

/** Prod Tel Aviv — wired through shared pilot shell without changing copy. */
export function TelAvivPilotLandingPage({ view }: TelAvivPilotLandingPageProps) {
  return <LocationPilotLandingPage view={view} content={getTelAvivPilotPageContent()} />;
}