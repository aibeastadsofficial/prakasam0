import { Suspense } from "react";
import { BusinessDirectoryView } from "@/components/BusinessDirectoryView";

export default function ClothingPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading clothing shops...</div>}>
      <BusinessDirectoryView
        title="Clothing, Saree & Textile Showrooms"
        subtitle="Apparel stores, saree houses, and textile showrooms in Prakasam District"
        fixedGroup="clothing"
      />
    </Suspense>
  );
}
