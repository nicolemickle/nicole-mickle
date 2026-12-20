"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FadeIn, SlideIn, TextReveal, Stagger, StaggerChild } from "./animate";
import { neighborhoods as codeNeighborhoods, type Neighborhood } from "@/lib/neighborhoods";
import type { NeighborhoodPageContent } from "@/lib/neighborhood-page-content";
import { FaqAccordion } from "./faq-accordion";

gsap.registerPlugin(ScrollTrigger);

function splitOnDash(text: string): { name: string; detail: string } | null {
  const idx = text.indexOf(" – ");
  if (idx === -1) return null;
  return { name: text.slice(0, idx), detail: text.slice(idx + 3) };
}

// Abbreviations whose period doesn't end a sentence ("Dr. Phillips", "St. Cloud").
const ABBREVIATIONS = /(?:^|\s)(?:Dr|St|Mt|Ft|Mr|Mrs|Ms|Jr|Sr|vs|No|Ave|Blvd|Rd|approx|U\.S)\.$/;

/** First sentence of a paragraph, ignoring periods in common abbreviations. */
function firstSentence(text: string): string {
  const re = /[.!?](?=\s)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const head = text.slice(0, m.index + 1);
    if (!ABBREVIATIONS.test(head)) return head;
  }
  return text;
}

interface Props {
  neighborhood: Neighborhood;
  related: Neighborhood[];
  /** SEO-rewrite content. Absent for neighborhoods not covered by the sheet,
   *  which then render exactly as they did before. */
  content?: NeighborhoodPageContent;
  /** Every guide with Studio edits applied, for the related-link cards. */
  allNeighborhoods?: Neighborhood[];
}

export function NeighborhoodDetailClient({ neighborhood: n, related, content, allNeighborhoods }: Props) {
  const neighborhoods = allNeighborhoods ?? codeNeighborhoods;
  const pullQuote = n.pullQuote ?? firstSentence(n.lifestyle);
  // With its own quote the whole Lifestyle paragraph shows; otherwise the
  // first sentence moved up into the quote, so the paragraph starts after it.
  const remainingLifestyle = n.pullQuote ? n.lifestyle : n.lifestyle.slice(pullQuote.length).trim();
  const priceCols =
    n.priceSegments.length >= 4 ? "md:grid-cols-2 lg:grid-cols-4" : n.priceSegments.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3";

  const containerRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);
  const statsBandRef = useRef<HTMLDivElement>(null);
  const pullQuoteRef = useRef<HTMLParagraphElement>(null);
  const sectionHeadlinesRef = useRef<(HTMLElement | null)[]>([]);
  const darkSectionsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero image – slow parallax (moves at 80% scroll speed)
      if (heroImageRef.current) {
        gsap.to(heroImageRef.current, {
          yPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: heroImageRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Stats band – numbers slide up with stagger
      if (statsBandRef.current) {
        const statItems = statsBandRef.current.querySelectorAll("[data-stat]");
        gsap.from(statItems, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: statsBandRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });
      }

      // Pull quote – word-by-word reveal scrubbed to scroll
      if (pullQuoteRef.current) {
        const words = pullQuoteRef.current.querySelectorAll("[data-word]");
        gsap.set(words, { opacity: 0.15, y: 8 });
        gsap.to(words, {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: {
            trigger: pullQuoteRef.current,
            start: "top 80%",
            end: "top 30%",
            scrub: 0.8,
          },
        });
      }

      // Section headlines – subtle scale from 1.02 to 1.0
      sectionHeadlinesRef.current.forEach((el) => {
        if (!el) return;
        gsap.from(el, {
          scale: 1.03,
          ease: "power2.out",
          duration: 1.2,
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      });

      // Dark sections – background parallax feel
      darkSectionsRef.current.forEach((el) => {
        if (!el) return;
        const inner = el.querySelector("[data-parallax-inner]");
        if (inner) {
          gsap.from(inner, {
            y: 40,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "top 20%",
              scrub: true,
            },
          });
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      {/* Hero */}
      <section className="pt-32 lg:pt-36 pb-0">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
          <FadeIn>
            <Link
              href="/neighborhoods"
              className="text-[12px] tracking-wide text-neutral-400 hover:text-charcoal transition-colors duration-300 mb-12 lg:mb-16 inline-flex items-center gap-2 py-2"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M13 8H3M7 4l-4 4 4 4" />
              </svg>
              All Neighborhoods
            </Link>
          </FadeIn>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <div className="lg:col-span-6">
              {/* One h1 carrying the full target phrase. The neighborhood name
                  stays the dominant display line; the keyword lead-in sits above
                  it as an eyebrow so the heading reads "Homes for Sale in
                  Clermont, FL" in the DOM without breaking the hero typography. */}
              <TextReveal>
                <h1
                  ref={(el) => { sectionHeadlinesRef.current[0] = el; }}
                  className="text-charcoal"
                >
                  {content?.h1Lead ? (
                    <span className="block text-[12px] sm:text-[13px] tracking-[0.25em] uppercase text-neutral-400 mb-3 sm:mb-4">
                      {content.h1Lead}
                    </span>
                  ) : null}
                  <span className="block font-[family-name:var(--font-playfair)] text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-[-0.03em]">
                    {content?.h1Display || n.name}
                  </span>
                </h1>
              </TextReveal>
              <FadeIn delay={0.3}>
                <p className="text-[clamp(1.05rem,1.8vw,1.25rem)] text-neutral-500 max-w-xl mb-6 mt-5">
                  {n.tagline}
                </p>
                <div className="flex flex-wrap items-center gap-x-0 gap-y-2">
                  {n.lifestyleTags.map((tag, i) => (
                    <span key={tag} className="flex items-center">
                      <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400">
                        {tag}
                      </span>
                      {i < n.lifestyleTags.length - 1 && (
                        <span className="w-[1px] h-3 bg-neutral-200 mx-4" />
                      )}
                    </span>
                  ))}
                </div>
              </FadeIn>
            </div>

            {/* Neighborhood image */}
            <SlideIn direction="right" className="lg:col-span-5 lg:col-start-7">
              <div ref={heroImageRef} className="overflow-hidden">
                {n.image && n.image !== "placeholder" ? (
                  <div className="relative aspect-video w-full overflow-hidden">
                    <Image
                      src={n.image}
                      alt={n.name}
                      fill
                      sizes="(min-width: 1024px) 42vw, 100vw"
                      className="object-cover"
                      priority
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full bg-forest flex items-center justify-center">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/10">
                      <path d="M3 21h18v-9L12 3 3 12v9z" />
                      <path d="M9 21v-6h6v6" />
                    </svg>
                  </div>
                )}
              </div>
            </SlideIn>
          </div>
        </div>

        {/* Stats band */}
        <div className="bg-cream py-10 lg:py-14 mt-12 lg:mt-16">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <div ref={statsBandRef} className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
              <div data-stat>
                <p className="font-[family-name:var(--font-playfair)] text-[17px] text-charcoal">{n.priceRange}</p>
                <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-400 mt-1">Price Range</p>
              </div>
              <div data-stat>
                <p className="font-[family-name:var(--font-playfair)] text-[17px] text-charcoal">{n.commute.downtown}</p>
                <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-400 mt-1">Downtown</p>
              </div>
              <div data-stat>
                <p className="font-[family-name:var(--font-playfair)] text-[17px] text-charcoal">{n.commute.airport}</p>
                <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-400 mt-1">Airport</p>
              </div>
              <div data-stat>
                <p className="font-[family-name:var(--font-playfair)] text-[17px] text-charcoal">{n.commute.disney}</p>
                <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-400 mt-1">Disney</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Keyword intro — an addition below the hero, ahead of the existing
          lifestyle content. The hero copy and stat row are untouched. */}
      {content?.intro ? (
        <section className="pt-16 lg:pt-24">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <FadeIn>
              <p className="max-w-3xl text-[18px] sm:text-[18px] leading-[1.75] text-neutral-600">
                {content.intro}
              </p>
            </FadeIn>
          </div>
        </section>
      ) : null}

      {/* Photo Gallery */}
      {n.gallery && n.gallery.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <FadeIn>
              <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-10">
                Around {n.name}
              </p>
            </FadeIn>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              {n.gallery.map((img, i) => (
                <FadeIn key={img.src} delay={i * 0.1}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className="object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lifestyle + Fit Check */}
      <section className="bg-linen">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
          {/* Pull quote band */}
          <div className="py-16 lg:py-24 border-b border-warm-200/40">
            <div className="border-l-[3px] border-forest pl-8 lg:pl-10 max-w-4xl">
              <p
                ref={pullQuoteRef}
                className="font-[family-name:var(--font-playfair)] italic text-[clamp(1.35rem,2.5vw,2.15rem)] leading-[1.45] text-charcoal"
              >
                {`\u201C${pullQuote}\u201D`.split(/(\s+)/).map((segment, i) =>
                  /\s+/.test(segment) ? (
                    <span key={i}>{segment}</span>
                  ) : (
                    <span key={i} data-word className="inline-block">
                      {segment}
                    </span>
                  )
                )}
              </p>
              {n.pullQuoteAttribution ? (
                <p className="mt-6 text-[13px] tracking-wide text-neutral-500">
                  {n.pullQuoteAttribution}
                </p>
              ) : null}
            </div>
          </div>

          {/* Body + fit card */}
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 py-16 lg:py-24 lg:items-start">
            <SlideIn direction="left" className="lg:col-span-6">
              <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 mb-5">The Lifestyle</p>
              {remainingLifestyle && (
                <p className="text-[18px] text-neutral-500 leading-[1.9]">
                  {remainingLifestyle}
                </p>
              )}

              {n.highlights && n.highlights.length > 0 && (
                <div className="mt-12 lg:mt-14">
                  <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 mb-6">
                    The Highlights
                  </p>
                  <ul className="space-y-0">
                    {n.highlights.map((h, i) => (
                      <li
                        key={h}
                        className="flex gap-5 items-start border-t border-warm-200/60 py-4 first:border-t-0 first:pt-0"
                      >
                        <span className="text-[11px] tracking-[0.2em] text-forest/50 font-medium shrink-0 mt-1">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <p className="text-[18px] text-neutral-600 leading-relaxed">
                          {h}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </SlideIn>

            <FadeIn className="lg:col-span-5 lg:col-start-8 lg:sticky lg:top-32">
              <div className="border border-warm-200/60 bg-white p-8 lg:p-10">
                <div className="mb-8 pb-8 border-b border-neutral-100">
                  <p className="text-[10px] tracking-[0.25em] uppercase text-forest mb-4">
                    Best For
                  </p>
                  <ul className="space-y-3">
                    {n.bestFor.map((item) => (
                      <li key={item} className="flex gap-3 text-[18px] text-neutral-600 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-forest shrink-0 mt-[7px]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 mb-4">
                    Not Ideal For
                  </p>
                  <ul className="space-y-3">
                    {n.notIdealFor.map((item) => (
                      <li key={item} className="flex gap-3 text-[18px] text-neutral-500 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-neutral-300 shrink-0 mt-[7px]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Price Points */}
      <section className="py-20 lg:py-32">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
          <FadeIn>
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-14 lg:mb-20">
              <div className="lg:col-span-5">
                <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 mb-3">
                  Price Points
                </p>
                <p
                  ref={(el) => { sectionHeadlinesRef.current[1] = el; }}
                  className="font-[family-name:var(--font-playfair)] text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] text-charcoal"
                >
                  {n.priceRange}
                </p>
              </div>
              <div className="lg:col-span-5 lg:col-start-8">
                <p className="text-[18px] lg:text-[18px] text-neutral-500 leading-[1.6]">
                  What it costs to live in {n.name}, from entry-level to premium.
                </p>
              </div>
            </div>
          </FadeIn>
          <Stagger className={`grid ${priceCols} gap-[1px] bg-neutral-200`}>
            {n.priceSegments.map((seg, i) => (
              <StaggerChild key={seg.label} className="flex bg-neutral-200">
                <article className="flex flex-col h-full w-full bg-white p-8 lg:p-10">
                  <p className="text-neutral-300 text-[13px] tracking-wide mb-2">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-neutral-500 mb-2">{seg.label}</p>
                  <p className="font-[family-name:var(--font-playfair)] text-[clamp(1.15rem,1.8vw,1.5rem)] text-charcoal mb-4 min-h-[2lh]">
                    {seg.range}
                  </p>
                  <p className="text-[18px] text-neutral-500 leading-relaxed">
                    {seg.description}
                  </p>
                </article>
              </StaggerChild>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Listing spotlight (optional, from Studio > Listing spotlight) */}
      {n.listing ? (
        <section className="pb-20 lg:pb-32">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <FadeIn>
              <div className={`grid ${n.listing.image ? "lg:grid-cols-12" : ""} border border-warm-200/60 bg-linen`}>
                {n.listing.image ? (
                  <div className="relative lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[28rem] overflow-hidden">
                    <Image
                      src={n.listing.image.src}
                      alt={n.listing.image.alt}
                      fill
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className={`${n.listing.image ? "lg:col-span-6" : "max-w-3xl"} p-8 lg:p-14 flex flex-col justify-center`}>
                  <p className="text-[10px] tracking-[0.3em] uppercase text-forest mb-5">
                    {n.listing.eyebrow}
                  </p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.15] tracking-[-0.02em] text-charcoal mb-6">
                    {n.listing.headline}
                  </h2>
                  {n.listing.body ? (
                    <p className="text-[18px] text-neutral-500 leading-[1.8] mb-6">{n.listing.body}</p>
                  ) : null}
                  {n.listing.details ? (
                    <p className="text-[13px] tracking-wide text-neutral-600 border-t border-warm-200/60 pt-5 mb-8">
                      {n.listing.details}
                    </p>
                  ) : null}
                  {n.listing.primary || n.listing.secondary ? (
                    <div className="flex flex-wrap items-center gap-6">
                      {n.listing.primary ? (
                        <Link
                          href={n.listing.primary.href}
                          className="inline-flex items-center bg-forest px-6 py-3 text-[13px] tracking-wide font-medium text-white hover:bg-forest-light transition-colors duration-300"
                        >
                          {n.listing.primary.label}
                        </Link>
                      ) : null}
                      {n.listing.secondary ? (
                        <Link
                          href={n.listing.secondary.href}
                          className="text-[13px] tracking-wide font-medium text-forest border-b border-forest pb-0.5 hover:border-forest-light hover:text-forest-light transition-all duration-300"
                        >
                          {n.listing.secondary.label}
                        </Link>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </FadeIn>
          </div>
        </section>
      ) : null}

      {/* New Construction */}
      <section className="py-20 lg:py-32 border-t border-neutral-100">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
          <FadeIn>
            <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-8">
              New Construction
            </p>
            {n.newConstruction.builders.length > 0 ? (
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
                <div className="lg:col-span-7">
                  <h2
                    ref={(el) => { sectionHeadlinesRef.current[2] = el; }}
                    className="font-[family-name:var(--font-playfair)] text-[clamp(1.5rem,2.5vw,2rem)] leading-[1.15] tracking-[-0.02em] text-charcoal mb-6"
                  >
                    New Construction Homes in {n.name}
                  </h2>
                  <p className="text-[18px] text-neutral-500 leading-[1.85] mb-8">
                    {n.newConstruction.summary}
                  </p>
                  <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 mb-3">Builders</p>
                  <div className="flex flex-wrap gap-2">
                    {n.newConstruction.builders.map((b) => (
                      <span
                        key={b}
                        className="border border-neutral-300 bg-white px-3 py-1.5 text-[12px] tracking-wide text-neutral-500"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                  <Link
                    href="/new-construction/builders"
                    className="group mt-6 inline-flex items-center gap-2 text-[13px] tracking-wide font-medium text-forest border-b border-forest pb-0.5 hover:border-forest-light hover:text-forest-light transition-all duration-300"
                  >
                    Orlando new construction builders
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="group-hover:translate-x-1 transition-transform duration-300">
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </Link>
                </div>
                {n.newConstruction.communities.length > 0 && (
                  <div className="lg:col-span-4 lg:col-start-9 border-t lg:border-t-0 lg:border-l border-neutral-200 pt-8 lg:pt-0 lg:pl-10">
                    <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 mb-4">
                      Active Communities
                    </p>
                    <ul className="space-y-0">
                      {n.newConstruction.communities.map((c) => (
                        <li key={c} className="text-[18px] text-neutral-500 border-b border-neutral-200 py-3 last:border-b-0">
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="max-w-3xl">
                <div className="border-l-[3px] border-forest/20 pl-6">
                  <p className="text-[18px] text-neutral-500 leading-[1.85]">
                    {n.newConstruction.summary}
                  </p>
                </div>
              </div>
            )}
          </FadeIn>
        </div>
      </section>

      {/* Schools & Dining */}
      <section
        ref={(el) => { darkSectionsRef.current[0] = el; }}
        className="py-20 lg:py-32 bg-forest text-white relative overflow-hidden"
      >
        <div data-parallax-inner className="max-w-[90rem] mx-auto px-6 lg:px-12">
          <div className="grid md:grid-cols-2 gap-16 lg:gap-24">
            <SlideIn direction="left">
              <p className="text-[10px] tracking-[0.35em] uppercase text-white/40 mb-5">
                Schools
              </p>
              <h3 className="font-[family-name:var(--font-playfair)] text-[clamp(1.25rem,2vw,1.75rem)] text-white mb-8">
                Education in {n.name}
              </h3>
              <ul className="space-y-0">
                {n.schools.map((s) => {
                  const parts = splitOnDash(s);
                  const parenMatch = s.match(/^(.+?)\s*(\(.+\))$/);
                  if (parts) {
                    return (
                      <li key={s} className="border-b border-white/10 py-4 first:pt-0">
                        <p className="text-[18px] text-white/80 font-medium">{parts.name}</p>
                        <p className="text-[16px] text-white/60 mt-0.5">{parts.detail}</p>
                      </li>
                    );
                  }
                  if (parenMatch) {
                    return (
                      <li key={s} className="border-b border-white/10 py-4 first:pt-0">
                        <p className="text-[18px] text-white/80 font-medium">{parenMatch[1]}</p>
                        <p className="text-[16px] text-white/60 mt-0.5">{parenMatch[2]}</p>
                      </li>
                    );
                  }
                  return (
                    <li key={s} className="text-[18px] text-white/60 border-b border-white/10 py-4 first:pt-0">
                      {s}
                    </li>
                  );
                })}
              </ul>
            </SlideIn>

            <SlideIn direction="right">
              <p className="text-[10px] tracking-[0.35em] uppercase text-white/40 mb-5">
                Dining
              </p>
              <h3 className="font-[family-name:var(--font-playfair)] text-[clamp(1.25rem,2vw,1.75rem)] text-white mb-8">
                Where to eat
              </h3>
              <ul className="space-y-0">
                {n.dining.map((d) => {
                  const parts = splitOnDash(d);
                  if (parts) {
                    return (
                      <li key={d} className="border-b border-white/10 py-4 first:pt-0">
                        <p className="text-[18px] text-white/80 font-medium">{parts.name}</p>
                        <p className="text-[16px] text-white/60 mt-0.5">{parts.detail}</p>
                      </li>
                    );
                  }
                  return (
                    <li key={d} className="text-[18px] text-white/60 border-b border-white/10 py-4 first:pt-0">
                      {d}
                    </li>
                  );
                })}
              </ul>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* Parks & Recreation (optional, from Studio > Schools, dining, tips) */}
      {n.parks && n.parks.length > 0 ? (
        <section className="py-20 lg:py-32 border-b border-neutral-100">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
              <FadeIn className="lg:col-span-4">
                <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-5">
                  Parks &amp; Recreation
                </p>
                <h2 className="font-[family-name:var(--font-playfair)] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-charcoal">
                  Getting outside in {n.name}
                </h2>
              </FadeIn>
              <div className="lg:col-span-7 lg:col-start-6">
                <ul className="space-y-0">
                  {n.parks.map((p) => {
                    const parts = splitOnDash(p);
                    return (
                      <li key={p} className="border-b border-neutral-200 py-5 first:pt-0">
                        {parts ? (
                          <>
                            <p className="text-[18px] text-charcoal font-medium">{parts.name}</p>
                            <p className="text-[16px] text-neutral-500 mt-0.5">{parts.detail}</p>
                          </>
                        ) : (
                          <p className="text-[18px] text-neutral-600">{p}</p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Nicole's Local Tips */}
      <section className="py-20 lg:py-32">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
            <FadeIn className="lg:col-span-4">
              <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-5">
                Local Tips
              </p>
              <h2
                ref={(el) => { sectionHeadlinesRef.current[3] = el; }}
                className="font-[family-name:var(--font-playfair)] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-charcoal mb-6"
              >
                Nicole&apos;s {n.name} notes
              </h2>
              <div className="border-t border-neutral-100 pt-4">
                <p className="text-[13px] font-medium text-charcoal">Nicole Mickle</p>
                <p className="text-[11px] text-neutral-400">30 years in Orlando</p>
              </div>
            </FadeIn>

            <div className="lg:col-span-7 lg:col-start-6">
              <Stagger className="border border-neutral-200 bg-cream divide-y divide-warm-200">
                {n.localTips.map((tip, i) => (
                  <StaggerChild key={tip} className="p-8 lg:p-10">
                    <p className="text-[clamp(1.25rem,2vw,1.75rem)] font-[family-name:var(--font-playfair)] text-forest/10 leading-none mb-3">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <p className="text-[18px] text-neutral-500 leading-[1.8]">
                      {tip}
                    </p>
                  </StaggerChild>
                ))}
              </Stagger>
            </div>
          </div>
        </div>
      </section>

      {/* History timeline (optional, from Studio > History + changes) */}
      {n.history && n.history.length > 0 ? (
        <section className="py-20 lg:py-32 border-t border-neutral-100">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
              <FadeIn className="lg:col-span-4">
                <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-5">
                  History
                </p>
                <h2 className="font-[family-name:var(--font-playfair)] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-charcoal">
                  The story of {n.name}
                </h2>
              </FadeIn>
              <div className="lg:col-span-7 lg:col-start-6">
                <Stagger className="border-l border-warm-200">
                  {n.history.map((h) => (
                    <StaggerChild key={`${h.year}-${h.title}`} className="relative pl-8 lg:pl-10 pb-10 last:pb-0">
                      <span aria-hidden className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full bg-forest" />
                      <p className="text-[clamp(1.25rem,2vw,1.75rem)] font-[family-name:var(--font-playfair)] text-forest leading-none mb-3">
                        {h.year}
                      </p>
                      <h3 className="text-[18px] font-medium text-charcoal mb-2">{h.title}</h3>
                      <p className="text-[18px] text-neutral-500 leading-[1.8]">{h.text}</p>
                    </StaggerChild>
                  ))}
                </Stagger>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* What's changing (optional, from Studio > History + changes) */}
      {n.changes && n.changes.length > 0 ? (
        <section className="py-20 lg:py-32 border-t border-neutral-100 bg-linen">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
              <FadeIn className="lg:col-span-4">
                <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-5">
                  Development
                </p>
                <h2 className="font-[family-name:var(--font-playfair)] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-charcoal mb-6">
                  What&apos;s changing in {n.name}
                </h2>
                <p className="text-[18px] text-neutral-500 leading-[1.8]">
                  Approved and planned projects, with a link to the public record for each.
                </p>
              </FadeIn>
              <div className="lg:col-span-7 lg:col-start-6">
                <Stagger className="border border-neutral-200 bg-cream divide-y divide-warm-200">
                  {n.changes.map((c) => (
                    <StaggerChild key={c.name} className="p-8 lg:p-10">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-3">
                        <h3 className="font-[family-name:var(--font-playfair)] text-[clamp(1.15rem,1.6vw,1.4rem)] text-charcoal leading-snug">
                          {c.name}
                        </h3>
                        {c.date ? (
                          <p className="text-[10px] tracking-[0.25em] uppercase text-forest">{c.date}</p>
                        ) : null}
                      </div>
                      {c.location ? (
                        <p className="text-[16px] text-neutral-500 mb-3">{c.location}</p>
                      ) : null}
                      <p className="text-[18px] text-neutral-500 leading-[1.8]">{c.status}</p>
                      {c.sourceUrl ? (
                        <a
                          href={c.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-4 text-[16px] text-forest underline underline-offset-4 decoration-forest/30 hover:decoration-forest"
                        >
                          Source: {c.sourceLabel || "public record"}
                        </a>
                      ) : null}
                    </StaggerChild>
                  ))}
                </Stagger>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* FAQ — copy here must stay word-for-word identical to the FAQPage
          JSON-LD emitted by the route, which reads the same array. */}
      {content && content.faq.length > 0 ? (
        <section className="py-20 lg:py-32 border-t border-neutral-100">
          <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
              <FadeIn className="lg:col-span-4">
                <p className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 mb-5">
                  Frequently Asked
                </p>
                <h2 className="font-[family-name:var(--font-playfair)] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-charcoal">
                  {n.name} home-buying FAQ
                </h2>
              </FadeIn>
              <div className="lg:col-span-7 lg:col-start-6">
                <FaqAccordion items={content.faq} />
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Related Neighborhoods */}
      <section className="border-t border-neutral-100 py-16 lg:py-24">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
          <FadeIn>
            <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 mb-8">
              Other neighborhoods to consider
            </p>
          </FadeIn>
          {content && content.relatedLinks.length > 0 ? (
            // Editorially chosen destinations. The card keeps the name and
            // tagline; the descriptive anchor phrase replaces the decorative
            // "View guide" so the link text itself carries the keyword.
            <Stagger className={`grid ${priceCols} gap-[1px] bg-neutral-200`}>
              {content.relatedLinks.map((link) => {
                const target = neighborhoods.find(
                  (nb) => `/neighborhoods/${nb.slug}` === link.href,
                );
                return (
                  <StaggerChild key={link.href} className="flex">
                    <Link
                      href={link.href}
                      className="group flex flex-col h-full w-full bg-white p-8 lg:p-10 hover:bg-neutral-50 transition-colors duration-300"
                    >
                      {target ? (
                        <>
                          <h3 className="font-[family-name:var(--font-playfair)] text-lg text-charcoal group-hover:text-forest transition-colors duration-300 mb-2 min-h-[2lh]">
                            {target.name}
                          </h3>
                          <p className="text-[18px] text-neutral-500 leading-relaxed mb-6 line-clamp-2">
                            {target.tagline}
                          </p>
                        </>
                      ) : null}
                      <span className="mt-auto text-[12px] text-forest group-hover:translate-x-0.5 transition-transform duration-300">
                        {link.label} &rarr;
                      </span>
                    </Link>
                  </StaggerChild>
                );
              })}
            </Stagger>
          ) : (
            <Stagger className={`grid ${priceCols} gap-[1px] bg-neutral-200`}>
              {related.map((nb) => (
                <StaggerChild key={nb.slug} className="flex">
                  <Link
                    href={`/neighborhoods/${nb.slug}`}
                    className="group flex flex-col h-full w-full bg-white p-8 lg:p-10 hover:bg-neutral-50 transition-colors duration-300"
                  >
                    <h3 className="font-[family-name:var(--font-playfair)] text-lg text-charcoal group-hover:text-forest transition-colors duration-300 mb-2 min-h-[2lh]">
                      {nb.name}
                    </h3>
                    <p className="text-[18px] text-neutral-500 leading-relaxed mb-4 line-clamp-2">
                      {nb.tagline}
                    </p>
                    <span className="mt-auto text-[11px] tracking-[0.15em] uppercase text-forest opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      View guide
                    </span>
                  </Link>
                </StaggerChild>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 lg:py-32 border-t border-neutral-100">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12 text-center">
          <FadeIn>
            <div className="w-12 h-[1px] bg-forest/30 mx-auto mb-8" />
            <h2
              ref={(el) => { sectionHeadlinesRef.current[4] = el; }}
              className="font-[family-name:var(--font-playfair)] text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.15] tracking-[-0.02em] text-charcoal mb-4"
            >
              Interested in {n.name}?
            </h2>
            <p className="text-[18px] text-neutral-500 max-w-xl mx-auto mb-10">
              I can tell you what it&apos;s really like to live here, what the market
              looks like right now, and whether it&apos;s the right fit for your lifestyle.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 text-[13px] tracking-wide font-medium text-forest border-b border-forest pb-0.5 hover:border-forest-light hover:text-forest-light transition-all duration-300"
              >
                Ask about {n.name}
                <svg
                  width="14" height="14" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="1.5"
                  className="group-hover:translate-x-1 transition-transform duration-300"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </Link>
              <span className="text-neutral-200 hidden sm:block">|</span>
              <a
                href={n.searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] tracking-wide text-neutral-400 hover:text-charcoal transition-colors duration-300"
              >
                Search {n.name} homes
              </a>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
