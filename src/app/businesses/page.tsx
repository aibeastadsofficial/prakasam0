import { Suspense } from "react";
import { BusinessDirectoryView } from "@/components/BusinessDirectoryView";

export default function BusinessesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading directory...</div>}>
      <BusinessDirectoryView
        title="All Prakasam District Businesses"
        subtitle="Server-side search & filtering across all 28 official mandals and 28 business categories"
      />
    </Suspense>
  );
}
