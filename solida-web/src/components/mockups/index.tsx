import type { ServiceItem } from "@/types";
import DashboardMockup from "./DashboardMockup";
import ConstatMockup from "./ConstatMockup";
import ExpertiseMockup from "./ExpertiseMockup";
import AttestationMockup from "./AttestationMockup";
import ComingSoonMockup from "./ComingSoonMockup";

/** Aiguille une carte de service vers sa maquette. */
const ServiceMockup = ({ kind }: { kind: ServiceItem["mockup"] }) => {
  switch (kind) {
    case "dashboard":
      return <DashboardMockup />;
    case "constat":
      return <ConstatMockup />;
    case "expertise":
      return <ExpertiseMockup />;
    case "attestation":
      return <AttestationMockup />;
    case "soon":
    default:
      return <ComingSoonMockup />;
  }
};

export default ServiceMockup;
export {
  DashboardMockup,
  ConstatMockup,
  ExpertiseMockup,
  AttestationMockup,
  ComingSoonMockup,
};
