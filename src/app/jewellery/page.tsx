import { Suspense } from "react";
import { BusinessDirectoryView } from "@/components/BusinessDirectoryView";

export default function JewelleryPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading jewellery shops...</div>}>
      <BusinessDirectoryView
        title="Gold, Silver & Jewellery Shops"
        subtitle="Verified gold, silver, and diamond jewellery showrooms across Prakasam District"
        fixedGroup="jewellery"
      />
    </Suspense>
  );
}
