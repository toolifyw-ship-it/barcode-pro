import React, { useEffect } from "react";

export interface SEOHeadProps {
  currentPath: string;
}

interface RouteMetadata {
  title: string;
  description: string;
  type?: "website" | "article";
  category?: string;
}

const ROUTE_SEO_MAP: Record<string, RouteMetadata> = {
  "/": {
    title: "Free Barcode & QR Code Generator - Barcoder Pro",
    description: "Generate professional barcodes (Code 128, EAN, UPC) and QR codes instantly. Fast, private, and free barcode maker tool for retail, logistics, and inventory.",
    type: "website",
    category: "BusinessApplication"
  },
  "/code128-generator": {
    title: "Free Code 128 Barcode Generator Online - Barcoder Pro",
    description: "Generate high-density Code 128 barcodes instantly. Free, 100% private, and download-ready in high-resolution PNG format.",
    type: "website",
    category: "UtilityApplication"
  },
  "/ean13-generator": {
    title: "Free EAN-13 Barcode Generator Online - Barcoder Pro",
    description: "Generate compliant international EAN-13 product barcodes. Ideal for commercial retail products and Amazon packaging.",
    type: "website",
    category: "BusinessApplication"
  },
  "/upca-generator": {
    title: "Free UPC-A Retail Barcode Generator - Barcoder Pro",
    description: "Create USA and Canada product barcodes with our instant UPC-A barcode generator. Standard high resolution outputs.",
    type: "website",
    category: "BusinessApplication"
  },
  "/upc-generator": {
    title: "Free UPC-A Retail Barcode Generator - Barcoder Pro",
    description: "Create USA and Canada product barcodes with our instant UPC-A barcode generator. Standard high resolution outputs.",
    type: "website",
    category: "BusinessApplication"
  },
  "/upce-generator": {
    title: "Free UPC-E Barcode Generator for Retail - Barcoder Pro",
    description: "Generate high density UPC-E product barcodes. Small sizing standard for compact retail packaging.",
    type: "website",
    category: "BusinessApplication"
  },
  "/code39-generator": {
    title: "Free Code 39 Industrial Barcode Generator - Barcoder Pro",
    description: "Generate standard Code 39 industrial barcodes for military, logistics, and automotive tracking sectors.",
    type: "website",
    category: "UtilityApplication"
  },
  "/pdf417-generator": {
    title: "Free PDF417 Transport Barcode Generator - Barcoder Pro",
    description: "Create 2D linear stacked PDF417 barcodes for ID cards, driver licenses, and travel tickets instantly.",
    type: "website",
    category: "UtilityApplication"
  },
  "/datamatrix-generator": {
    title: "Free DataMatrix Micro Barcode Generator - Barcoder Pro",
    description: "Create industry-standard 2D DataMatrix matrix labels for electronics, medical devices, and manufacturing parcels.",
    type: "website",
    category: "BusinessApplication"
  },
  "/qr-code-generator": {
    title: "Free QR Code Marketing Canvas Online - Barcoder Pro",
    description: "Generate vector-quality QR codes for marketing campaigns, URLs, Wi-Fi connections, and digital business menus.",
    type: "website",
    category: "MarketingApplication"
  },
  "/gs1-barcode-generator": {
    title: "Free GS1 Compliant Barcode Maker - Barcoder Pro",
    description: "Generate standards compliant GS1-128 shipping and retail barcodes to streamline commerce workflows.",
    type: "website",
    category: "BusinessApplication"
  },
  "/barcode-scanner": {
    title: "Free Barcode & QR Code Scanner Online - Barcoder Pro",
    description: "Use your smartphone camera or upload a file directly to scan and decode barcodes and QR codes instantly. 100% private.",
    type: "website",
    category: "UtilityApplication"
  },
  "/bulk-barcode-generator": {
    title: "Free Bulk Barcode & QR Code Batch Creator - Barcoder Pro",
    description: "Enter multiple numbers or lines to bulk generate and download hundreds of custom barcodes as high density PNG images.",
    type: "website",
    category: "BusinessApplication"
  },
  "/blog/what-is-code128": {
    title: "What is Code 128 Barcode? Standard Industry Guide 2026 - Barcoder Pro",
    description: "Learn all details about Code 128 barcode format: specifications, character subsets A/B/C, and shipping guidelines.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/what-is-ean13": {
    title: "What is EAN-13 Barcode? Comprehensive Retail Guide - Barcoder Pro",
    description: "Discover the anatomy of international 13-digit EAN product barcodes, checksum math formulas, and layout specs.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/what-is-upc": {
    title: "What is UPC Barcode? Universal US Retail Standard - Barcoder Pro",
    description: "Understand the 12-digit Universal Product Code (UPC-A) layout, differences with EAN-13, and Amazon barcode policy.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/barcode-vs-qr-code": {
    title: "Linear Barcodes vs 2D QR Codes: Features Comparison - Barcoder Pro",
    description: "A thorough comparison between linear 1D barcodes and 2D matrix QR codes. Find which format fits your product needs.",
    type: "article",
    category: "EducationalGuide"
  },
  "/blog/gs1-guide": {
    title: "Universal GS1 Barcode Compliance Step-by-Step Guide - Barcoder Pro",
    description: "Learn how to obtain GS1 prefixes, allocate GTIN numbers correctly, and print compliant commercial logistics labels.",
    type: "article",
    category: "EducationalGuide"
  }
};

/**
 * Helper to update or create a <meta> element in <head>
 */
function setMetaTag(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/**
 * Helper to update or create a <link> element in <head>
 */
function setLinkTag(rel: string, href: string) {
  let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
}

/**
 * Decoupled Helmet-pattern Head Manager for Dynamic SEO & Schema.org JSON-LD
 * Adheres to AI Studio SEO guidelines & Google Search Central specifications.
 */
export const SEOHead: React.FC<SEOHeadProps> = ({ currentPath }) => {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const meta = ROUTE_SEO_MAP[currentPath] || {
      title: "Free Barcode & QR Code Generator - Barcoder Pro",
      description: "Generate professional barcodes (Code 128, EAN, UPC) and QR codes instantly. Fast, private, and free barcode maker tool for retail, logistics, and inventory management.",
      type: "website",
      category: "BusinessApplication"
    };

    const origin = window.location.origin || "https://barcoderpro-zeta.vercel.app";
    const canonicalUrl = `${origin}${currentPath}`;
    const socialImageUrl = `${origin}/og-image.png`;

    // 1. Primary Page Title & Meta Description
    document.title = meta.title;
    setMetaTag('meta[name="description"]', "name", "description", meta.description);

    // 2. Canonical URL Link
    setLinkTag("canonical", canonicalUrl);

    // 3. OpenGraph Social Sharing Card (Facebook, WhatsApp, Slack, LinkedIn)
    setMetaTag('meta[property="og:title"]', "property", "og:title", meta.title);
    setMetaTag('meta[property="og:description"]', "property", "og:description", meta.description);
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:type"]', "property", "og:type", meta.type || "website");
    setMetaTag('meta[property="og:site_name"]', "property", "og:site_name", "Barcoder Pro");
    setMetaTag('meta[property="og:image"]', "property", "og:image", socialImageUrl);

    // 4. Twitter / X Card
    setMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", meta.description);
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", socialImageUrl);

    // 5. Dynamic Schema.org Structured Data (JSON-LD)
    let dynamicLdJsonScript = document.getElementById("barcoder-dynamic-ldjson");
    if (!dynamicLdJsonScript) {
      dynamicLdJsonScript = document.createElement("script");
      dynamicLdJsonScript.id = "barcoder-dynamic-ldjson";
      dynamicLdJsonScript.setAttribute("type", "application/ld+json");
      document.head.appendChild(dynamicLdJsonScript);
    }

    const isBlog = currentPath.startsWith("/blog");
    const jsonLdData = isBlog
      ? {
          "@context": "https://schema.org",
          "@type": "TechArticle",
          "headline": meta.title,
          "description": meta.description,
          "url": canonicalUrl,
          "image": socialImageUrl,
          "datePublished": "2026-01-15T08:00:00+00:00",
          "dateModified": new Date().toISOString(),
          "author": {
            "@type": "Person",
            "name": "Sukanta Singha",
            "url": `${origin}/author`
          },
          "publisher": {
            "@type": "Organization",
            "name": "Barcoder Pro",
            "logo": {
              "@type": "ImageObject",
              "url": `${origin}/favicon.ico`
            }
          }
        }
      : {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": meta.title.split(" - ")[0],
          "alternateName": "Barcoder Pro",
          "url": canonicalUrl,
          "description": meta.description,
          "applicationCategory": meta.category || "BusinessApplication",
          "operatingSystem": "All",
          "browserRequirements": "Requires JavaScript. Requires HTML5 Canvas.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        };

    dynamicLdJsonScript.textContent = JSON.stringify(jsonLdData);
  }, [currentPath]);

  return null;
};
