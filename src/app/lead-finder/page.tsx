import { Suspense } from "react";
import { BusinessDirectoryView } from "@/components/BusinessDirectoryView";

export default function LeadFinderPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading Lead Finder...</div>}>
      <BusinessDirectoryView
        title="B2B Lead Finder — Prakasam District"
        subtitle="Pre-filtered for high-value sales prospects with public phone numbers and no recorded website"
        defaultHasPhone="true"
        defaultHasWebsite="false"
        leadFinderMode={true}
      />
    </Suspense>
  );
}
