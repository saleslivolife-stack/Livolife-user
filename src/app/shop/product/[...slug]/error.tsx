"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ProductError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[product page]", error.digest ?? "", error);
  }, [error]);

  return (
    <main className="max-w-frame mx-auto px-4 xl:px-0 py-20 text-center">
      <h2 className="text-2xl font-bold mb-3">This product couldn&apos;t be loaded</h2>
      <p className="text-muted-foreground mb-6">Please try again in a moment.</p>
      <div className="flex justify-center gap-3">
        <button onClick={reset} className="bg-primary text-primary-foreground px-6 py-2 rounded-full">
          Try again
        </button>
        <Link href="/shop" className="px-6 py-2 rounded-full ring-1 ring-border">
          Back to shop
        </Link>
      </div>
    </main>
  );
}
