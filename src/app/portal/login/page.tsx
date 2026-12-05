import { PortalApp } from "@/components/portal-app";
import { SiteShell } from "@/components/site-shell";

export const metadata = { title: "Client login" };

export default function Page() {
  return (
    <SiteShell>
      <PortalApp />
    </SiteShell>
  );
}
