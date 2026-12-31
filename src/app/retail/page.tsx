import { Suspense } from "react";
import { BusinessDirectoryView } from "@/components/BusinessDirectoryView";

export default function RetailPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading retail shops...</div>}>
      <BusinessDirectoryView
        title="Retail, Wholesale, Supermarkets & Grocery"
        subtitle="General retail stores, wholesale distributors, supermarkets, and grocery shops in Prakasam District"
        fixedGroup="retail"
      />
    </Suspense>
  );
}
