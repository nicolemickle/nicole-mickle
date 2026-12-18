"use client";

import { usePathname } from "next/navigation";

// The footer is shared by every page. The homepage gets its own line; all
// other pages keep the general one.
export function FooterCtaLine() {
  return usePathname() === "/" ? (
    <>
      Start with a 20-minute call. Bring your questions and I&apos;ll bring the
      local answers.
    </>
  ) : (
    <>
      Whether you&apos;re relocating from across the country or exploring new
      construction, let&apos;s find the right place for you.
    </>
  );
}
