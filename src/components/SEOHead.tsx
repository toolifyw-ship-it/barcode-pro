import React, { useEffect } from "react";
import { getBaseUrl } from "../lib/urlHelper";
import { trackAppEvent } from "../lib/analytics";
import { getSymbologySeoSpec } from "../lib/symbologySeoSpecs";
import { FAQ_PAGE_ITEMS, ROUTE_SEO_MAP, type RouteMetadata } from "../lib/routeSeoData";
import { PROGRAMMATIC_USE_CASES } from "../lib/programmaticUseCases";
import { INDIAN_LANG_FOOTER_LINKS, INDIAN_LANG_PATHS } from "../lib/useCasePaths";
import { INDIAN_LANG_PAGES } from "../lib/indianLangSeoData";

export { ROUTE_SEO_MAP, type RouteMetadata };

export interface SEOHeadProps {
  currentPath: string;
}

function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLinkTag(rel: string, href: string) {
  let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
}

function setHreflangTag(hreflang: string, href: string) {
  let link = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = "alternate";
    link.hreflang = hreflang;
    document.head.appendChild(link);
  }
  link.href = href;
}

function removeHreflangTags() {
  document
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((node) => node.parentNode?.removeChild(node));
}

const AI_REFERRER_DOMAINS = [
  "chatgpt.com",
  "gpt.com",
  "openai.com",
  "perplexity.ai",
  "claude.ai",
  "gemini.google.com",
  "lovable.dev",
  "lovable.app",
  "copilot.microsoft.com",
  "you.com",
  "phind.com"
];

function isPreviewOrStagingHost(): boolean {
  try {
    const metaEnv =
      typeof import.meta !== "undefined" && (import.meta as unknown as { env?: Record<string, string | undefined> }).env
        ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
        : {};

    if (metaEnv.VITE_IS_PREVIEW === "true" || metaEnv.VITE_NOINDEX === "true") {
      return true;
    }

    if (typeof window === "undefined") return false;
    const host = (window.location.hostname || "").toLowerCase();

    const configuredUrl = (metaEnv.NEXT_PUBLIC_SITE_URL || metaEnv.VITE_SITE_URL || "").trim();
    if (configuredUrl && !configuredUrl.startsWith("MY_") && !configuredUrl.startsWith("REPLACE_WITH_")) {
      try {
        const expectedHost = new URL(configuredUrl).hostname.toLowerCase();
        if (expectedHost && host && host !== expectedHost && host !== `www.${expectedHost}`) {
          return true;
        }
      } catch {
        // Ignore malformed optional URL
      }
    }

    return (
      /^ais-(dev|pre)-/i.test(host) ||
      /^deploy-preview-\d+--/i.test(host) ||
      /-git-[^.]+.*\.vercel\.app$/i.test(host)
    );
  } catch {
    return false;
  }
}

export const SEOHead: React.FC<SEOHeadProps> = ({ currentPath }) => {
  // Passive AI Search Analytics (100% Real Referrer Detection — Zero Fake Metrics)
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    try {
      const ref = (document.referrer || "").toLowerCase();
      if (!ref) return;
      const matchedSource = AI_REFERRER_DOMAINS.find((d) => ref.includes(d));
      if (matchedSource && !sessionStorage.getItem("barcoder_ai_ref_logged")) {
        sessionStorage.setItem("barcoder_ai_ref_logged", "1");
        const existingRaw = localStorage.getItem("barcoderProAiReferrals");
        const parsed: Record<string, number> = existingRaw ? JSON.parse(existingRaw) : {};
        parsed[matchedSource] = (parsed[matchedSource] || 0) + 1;
        localStorage.setItem("barcoderProAiReferrals", JSON.stringify(parsed));
        setTimeout(() => {
          trackAppEvent("ai_referral_visit", { ai_source: matchedSource });
        }, 1200);
      }
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const normalizedPath =
      currentPath.length > 1 && currentPath.endsWith("/")
        ? currentPath.slice(0, -1)
        : currentPath || "/";

    const matchedMeta = ROUTE_SEO_MAP[normalizedPath];
    const isIndexRouteAlias = normalizedPath === "/index.html";
    const is404Route = !matchedMeta && !isIndexRouteAlias;

    const meta: RouteMetadata = matchedMeta || (isIndexRouteAlias
      ? ROUTE_SEO_MAP["/"]
      : {
          title: "404 Page Not Found - Barcoder Pro",
          description:
            "The requested page could not be found on Barcoder Pro. Search our 18+ barcode generators, bulk CSV/ZIP tools, and GS1 guides.",
          type: "website",
          category: "WebPage",
          breadcrumbLabel: "404 Not Found",
          noindex: true
        });

    const effectiveCanonicalPath = meta.canonicalPath || (isIndexRouteAlias ? "/" : normalizedPath);
    const origin = getBaseUrl();
    const canonicalUrl = `${origin}${effectiveCanonicalPath === "/" ? "/" : effectiveCanonicalPath}`;
    const socialImageUrl = `${origin}/og-image.png`;
    const twitterImageUrl = `${origin}/twitter-card.png`;
    const homeUrl = `${origin}/`;
    const shouldNoindex = Boolean(meta.noindex || is404Route || isPreviewOrStagingHost());

    document.title = meta.title;
    document.documentElement.lang = meta.lang || "en";
    setMetaTag('meta[name="description"]', "name", "description", meta.description);
    setMetaTag(
      'meta[name="robots"]',
      "name",
      "robots",
      shouldNoindex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );
    setLinkTag("canonical", canonicalUrl);

    removeHreflangTags();
    if (!shouldNoindex) {
      if (effectiveCanonicalPath === "/" || INDIAN_LANG_PATHS.has(effectiveCanonicalPath)) {
        setHreflangTag("en", homeUrl);
        setHreflangTag("en-IN", homeUrl);
        INDIAN_LANG_FOOTER_LINKS.forEach((langItem) => {
          setHreflangTag(langItem.hreflang, `${origin}${langItem.path}`);
        });
        setHreflangTag("x-default", homeUrl);
      } else {
        setHreflangTag("en", canonicalUrl);
        setHreflangTag("en-IN", canonicalUrl);
        setHreflangTag("x-default", canonicalUrl);
      }
    }

    setMetaTag('meta[property="og:title"]', "property", "og:title", meta.title);
    setMetaTag('meta[property="og:description"]', "property", "og:description", meta.description);
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:type"]', "property", "og:type", meta.type || "website");
    setMetaTag('meta[property="og:site_name"]', "property", "og:site_name", "Barcoder Pro");
    setMetaTag('meta[property="og:image"]', "property", "og:image", socialImageUrl);

    setMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", meta.description);
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", twitterImageUrl);

    let dynamicLdJsonScript = document.getElementById("barcoder-dynamic-ldjson");
    if (!dynamicLdJsonScript) {
      dynamicLdJsonScript = document.createElement("script");
      dynamicLdJsonScript.id = "barcoder-dynamic-ldjson";
      dynamicLdJsonScript.setAttribute("type", "application/ld+json");
      document.head.appendChild(dynamicLdJsonScript);
    }

    const isBlogArticle = effectiveCanonicalPath.startsWith("/blog/");
    const symbologySpec = getSymbologySeoSpec(effectiveCanonicalPath);

    const breadcrumbItems: Array<Record<string, unknown>> = [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: homeUrl
      }
    ];

    if (isBlogArticle) {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 2,
        name: "Engineering Blog",
        item: `${origin}/blog`
      });
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 3,
        name: meta.breadcrumbLabel || meta.title.split(" - ")[0],
        item: canonicalUrl
      });
    } else if (effectiveCanonicalPath !== "/") {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 2,
        name: meta.breadcrumbLabel || meta.title.split(" - ")[0],
        item: canonicalUrl
      });
    }

    const graphNodes: Array<Record<string, unknown>> = [
      {
        "@type": "Organization",
        "@id": `${homeUrl}#organization`,
        name: "Barcoder Pro",
        url: homeUrl,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/pwa-512x512.png`,
          width: 512,
          height: 512
        },
        image: socialImageUrl,
        description:
          "Free, privacy-first online barcode and QR code generator suite for retail POS, Amazon FBA, logistics, and warehouse inventory management.",
        email: "sukanta.singha786@gmail.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Berhampore Town",
          addressLocality: "Berhampore",
          addressRegion: "West Bengal",
          postalCode: "742101",
          addressCountry: "IN"
        },
        founder: {
          "@type": "Person",
          "@id": `${origin}/author#sukanta-singha`,
          name: "Sukanta Singha",
          jobTitle: "Lead Software Engineer & Creator",
          url: `${origin}/author`,
          email: "sukanta.singha786@gmail.com"
        },
        foundingDate: "2024",
        areaServed: "Worldwide"
      },
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        name: "Barcoder Pro",
        url: homeUrl,
        publisher: { "@id": `${homeUrl}#organization` },
        inLanguage: "en-US",
        potentialAction: {
          "@type": "SearchAction",
          target: `${origin}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbItems
      }
    ];

    if (isBlogArticle) {
      graphNodes.push({
        "@type": "TechArticle",
        "@id": `${canonicalUrl}#article`,
        headline: meta.title,
        description: meta.description,
        url: canonicalUrl,
        mainEntityOfPage: canonicalUrl,
        image: socialImageUrl,
        datePublished: "2026-01-15T08:00:00+00:00",
        dateModified: "2026-11-01T08:00:00+00:00",
        inLanguage: "en-US",
        author: { "@id": `${origin}/author#sukanta-singha` },
        publisher: { "@id": `${homeUrl}#organization` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "h2", ".aeo-tldr-box"]
        }
      });
    } else {
      const isInfoPage =
        meta.category === "AboutPage" ||
        meta.category === "ContactPage" ||
        meta.category === "ProfilePage" ||
        meta.category === "WebPage";
      graphNodes.push({
        "@type": isInfoPage ? meta.category : ["WebApplication", "SoftwareApplication"],
        "@id": `${canonicalUrl}#webapp`,
        name: meta.title.split(" - ")[0],
        alternateName: "Barcoder Pro",
        url: canonicalUrl,
        description: meta.description,
        ...(!isInfoPage
          ? {
              applicationCategory: meta.category || "BusinessApplication",
              operatingSystem: "All",
              browserRequirements: "Requires JavaScript and HTML5 Canvas.",
              isAccessibleForFree: true,
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD"
              },
              featureList:
                "18+ Barcode Symbologies (Code 128, EAN-13, UPC-A, GS1-128, QR Code with Logo, DataMatrix, PDF417, Aztec), Bulk CSV/ZIP Generator, Saved Projects Vault, Camera Barcode Scanner, A4 Sticker Print Layout, 100% Client-Side Offline Privacy",
              potentialAction: {
                "@type": "ViewAction",
                name: "Generate Barcode via Direct Deep-Link",
                target: `${homeUrl}?type={barcode_type}&data={barcode_data}`
              }
            }
          : {}),
        inLanguage: meta.lang || "en-US",
        author: { "@id": `${origin}/author#sukanta-singha` },
        publisher: { "@id": `${homeUrl}#organization` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: symbologySpec ? ["h1", "h2", ".aeo-tldr-box"] : ["h1", "h2"]
        }
      });
    }

    // Symbology-specific or FAQPage structured data (1:1 synchronized with visible on-page Q&A)
    if (symbologySpec) {
      graphNodes.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: symbologySpec.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      });
    } else if (INDIAN_LANG_PAGES[effectiveCanonicalPath]) {
      const langSeo = INDIAN_LANG_PAGES[effectiveCanonicalPath];
      graphNodes.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        inLanguage: langSeo.hreflang,
        mainEntity: langSeo.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      });
    } else if (PROGRAMMATIC_USE_CASES[effectiveCanonicalPath]) {
      const seoSource = PROGRAMMATIC_USE_CASES[effectiveCanonicalPath];
      graphNodes.push({
        "@type": "SoftwareApplication",
        "@id": `${canonicalUrl}#software`,
        name: meta.title.split(" - ")[0],
        applicationCategory: "BusinessApplication",
        operatingSystem: "All",
        url: canonicalUrl,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD"
        },
        author: { "@id": `${origin}/author#sukanta-singha` }
      });
      graphNodes.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: seoSource.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      });
    } else if (effectiveCanonicalPath === "/faq") {
      graphNodes.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: FAQ_PAGE_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      });
    }

    // Rich Results–Compliant HowTo + LearningResource Walkthrough Schema (Replaces invalid HTML VideoObject)
    if (
      effectiveCanonicalPath === "/" ||
      effectiveCanonicalPath.endsWith("-generator") ||
      effectiveCanonicalPath === "/blog" ||
      isBlogArticle
    ) {
      graphNodes.push({
        "@type": "HowTo",
        "@id": `${canonicalUrl}#howto-walkthrough`,
        name: `How to Generate Print-Ready ${
          symbologySpec ? symbologySpec.shortName : "Commercial"
        } Barcodes in Under 60 Seconds`,
        description:
          "Step-by-step interactive workflow covering ISO/GS1 symbology selection, Modulo-10/103 check-digit verification, 300 DPI thermal calibration, and vector SVG or A4 sticker export.",
        image: socialImageUrl,
        totalTime: "PT1M",
        supply: [
          { "@type": "HowToSupply", name: "Product SKU, GS1 GTIN digits, or QR payload" },
          { "@type": "HowToSupply", name: "Thermal label roll or A4 self-adhesive sticker sheet" }
        ],
        tool: [
          { "@type": "HowToTool", name: "Barcoder Pro Client-Side Vector Engine" }
        ],
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Select ISO/GS1 Barcode Symbology",
            text: "Choose EAN-13 or UPC-A for retail POS checkout, Code 128 or GS1-128 for warehouse cartons, or QR/DataMatrix for 2D payloads.",
            url: `${canonicalUrl}#generator`
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Enter Payload & Verify Check Digit",
            text: "Type your SKU or GTIN digits—Barcoder Pro automatically validates Modulo-10 / Modulo-103 checksums in real time.",
            url: `${canonicalUrl}#generator`
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Calibrate Quiet Zone & Thermal DPI",
            text: "Maintain dark bars on a solid white background with full quiet-zone margins matched to 203, 300, or 600 DPI printheads.",
            url: `${canonicalUrl}#educational-guide-hub`
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Export Vector SVG, PNG, ZIP, or A4 Sheet",
            text: "Download lossless vector SVG, 300+ DPI PNG, bulk ZIP archives, or print multi-column A4 sheets at 100% Actual Size.",
            url: `${canonicalUrl}#educational-guide-hub`
          }
        ]
      });
    }

    dynamicLdJsonScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graphNodes
    });
  }, [currentPath]);

  return null;
};
