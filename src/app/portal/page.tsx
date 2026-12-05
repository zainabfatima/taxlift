import { PortalApp } from "@/components/portal-app";
import { SiteShell } from "@/components/site-shell";

export const metadata = { title: "Client portal" };

export default function Page() {
  return (
    <SiteShell>
      <PortalApp />
    </SiteShell>
  );
}
