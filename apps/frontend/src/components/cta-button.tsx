"use client";

import { apiFetch } from "../lib/api";

type Props = {
  slug: string;
  affiliateUrl: string;
  ctaText: string;
};

export function CtaButton({ slug, affiliateUrl, ctaText }: Props) {
  async function handleClick() {
    await apiFetch("/api/landing-pages/track-click", {
      method: "POST",
      body: JSON.stringify({ slug })
    }).catch(() => undefined);
  }

  return (
    <a
      href={affiliateUrl}
      target="_blank"
      rel="noreferrer"
      onClick={handleClick}
      className="inline-block rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-900"
    >
      {ctaText}
    </a>
  );
}
