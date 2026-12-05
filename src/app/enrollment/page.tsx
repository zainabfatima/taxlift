import { Suspense } from "react";
import { EnrollmentWizard } from "@/components/enrollment-wizard";
import { SiteShell } from "@/components/site-shell";

export const metadata = { title: "Enroll" };

export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<p className="px-4 py-10 text-sm text-muted">Loading enrollment…</p>}>
        <Gate searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}

async function Gate({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const pick = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] ?? "" : value ?? "";
  };
  return (
    <EnrollmentWizard
      initialAddress={pick("address")}
      initialOver={pick("over")}
      initialSavings={pick("savings")}
      initialCounty={pick("county")}
      initialCity={pick("city")}
      initialState={pick("state") || "GA"}
      initialZip={pick("zip")}
    />
  );
}
