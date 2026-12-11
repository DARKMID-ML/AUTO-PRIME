import type { ReactNode } from "react";
import ServicePageSections from "@/components/ServicePageSections";
import { usePageContenu } from "@/config/pagesContenu";
import type { PageFixeKey } from "@/types/admin";

export default function PageContenuSupplementaire({ page, children }: { page: PageFixeKey; children: ReactNode }) {
  const contenu = usePageContenu(page);
  const sections = <ServicePageSections sections={contenu.sections} layout={contenu.layout} />;

  if (contenu.afficherContenuNatif === false) return sections;
  return contenu.position === "before" ? <>{sections}{children}</> : <>{children}{sections}</>;
}
