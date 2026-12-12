"use client";

import { useEffect } from "react";
import Link from "next/link";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("Portal runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs">
        <div className="inline-block rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
          Application Error
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Kuch technical dikkat aayi hai
        </h1>
        <p className="text-xs leading-relaxed text-slate-600">
          {error?.message ||
            "Request process karte waqt error aaya. Kripya dobara try karein ya homepage par waapas jayein."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
