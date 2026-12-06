"use client";

import { useEffect } from "react";
import Link from "next/link";

/*
 * Error boundary for the public site.
 *
 * This is the other half of removing `catch { items = [] }`: a failed data
 * read now reaches here and says so, instead of rendering as "nothing
 * published yet". The visitor gets a way forward and the operator gets the
 * digest, which correlates with the server log without exposing the stack.
 */
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Server errors are already logged server-side; this covers client ones.
    console.error("Public site error:", error);
  }, [error]);

  return (
    <main className="site-container flex min-h-[60vh] flex-col justify-center py-24">
      <div className="measure-tight">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="section-title">This page could not be loaded.</h1>
        <p className="body-copy">
          The problem is on our side, not yours. Try again in a moment — if it persists, we would
          like to hear about it.
        </p>

        <div className="cta-actions mt-10">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-secondary-dark">
            Return home
          </Link>
        </div>

        <p className="mt-10 border-t border-rule pt-5 text-eyebrow uppercase tracking-[0.14em] text-stone-deep">
          <Link href="/contact" className="underline underline-offset-4">
            Report this
          </Link>
          {error.digest ? (
            <>
              {" · "}
              Reference <span className="font-mono normal-case tracking-normal">{error.digest}</span>
            </>
          ) : null}
        </p>
      </div>
    </main>
  );
}
