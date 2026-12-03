import { SITE_CONFIG } from "../config/seo";

const SPANISH_MONTHS: Record<string, string> = {
  enero: "01",
  ene: "01",
  febrero: "02",
  feb: "02",
  marzo: "03",
  mar: "03",
  abril: "04",
  abr: "04",
  mayo: "05",
  may: "05",
  junio: "06",
  jun: "06",
  julio: "07",
  jul: "07",
  agosto: "08",
  ago: "08",
  septiembre: "09",
  sep: "09",
  sept: "09",
  octubre: "10",
  oct: "10",
  noviembre: "11",
  nov: "11",
  diciembre: "12",
  dic: "12",
};

export function getSiteUrl(site?: URL | string): URL {
  if (site instanceof URL) return site;
  if (typeof site === "string" && site.length > 0) return new URL(site);
  return new URL("https://odalexistorres.vercel.app");
}

export function normalizeCanonicalUrl(pathname: string, site?: URL | string): string {
  const base = getSiteUrl(site);
  if (/^https?:\/\//i.test(pathname)) {
    const parsed = new URL(pathname);
    if (parsed.pathname !== "/" && parsed.pathname.endsWith("/")) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }
    return parsed.href;
  }

  const cleanPath =
    pathname === "/" ? "/" : pathname.replace(/\/+$/, "").replace(/^([^/])/, "/$1");
  return new URL(cleanPath, base).href;
}

export function resolveAssetUrl(assetPath: string, site?: URL | string): string {
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }
  const base = getSiteUrl(site);
  return new URL(assetPath.startsWith("/") ? assetPath : `/${assetPath}`, base).href;
}

export function parseSpanishDateToISO(dateStr?: string): string | undefined {
  if (!dateStr) return undefined;
  const trimmed = dateStr.trim();

  // Already ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }

  // Format: "12 de marzo, 2026" or "8 de marzo de 2026"
  const longMatch = trimmed
    .toLowerCase()
    .match(/^(\d{1,2})\s+de\s+([a-záéíóúñ]+)[,\s]+(?:de\s+)?(\d{4})$/i);
  if (longMatch) {
    const [, day, monthName, year] = longMatch;
    const month = SPANISH_MONTHS[monthName];
    if (month) {
      return `${year}-${month}-${day.padStart(2, "0")}`;
    }
  }

  // Format: "03 Mar 2026"
  const shortMatch = trimmed.toLowerCase().match(/^(\d{1,2})\s+([a-z]{3,4})\.?\s+(\d{4})$/i);
  if (shortMatch) {
    const [, day, monthName, year] = shortMatch;
    const month = SPANISH_MONTHS[monthName];
    if (month) {
      return `${year}-${month}-${day.padStart(2, "0")}`;
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return undefined;
}

export function buildDentistSchema(site?: URL | string) {
  const baseUrl = normalizeCanonicalUrl("/", site);
  const clinicId = `${baseUrl}#dentist`;
  const personId = `${baseUrl}#person`;
  const websiteId = `${baseUrl}#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dentist",
        "@id": clinicId,
        name: SITE_CONFIG.legalName,
        alternateName: SITE_CONFIG.alternateName,
        description: SITE_CONFIG.defaultDescription,
        url: baseUrl,
        telephone: SITE_CONFIG.contact.telephone,
        email: SITE_CONFIG.contact.email,
        logo: resolveAssetUrl(SITE_CONFIG.logo, site),
        image: [
          resolveAssetUrl(SITE_CONFIG.defaultOgImage, site),
          resolveAssetUrl(SITE_CONFIG.officeImage, site),
          resolveAssetUrl(SITE_CONFIG.doctorImage, site),
        ],
        medicalSpecialty: "Dentistry",
        areaServed: {
          "@type": "City",
          name: "Xalapa",
          containedInPlace: {
            "@type": "State",
            name: "Veracruz",
          },
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE_CONFIG.address.streetAddress,
          addressLocality: SITE_CONFIG.address.addressLocality,
          addressRegion: SITE_CONFIG.address.addressRegion,
          postalCode: SITE_CONFIG.address.postalCode,
          addressCountry: SITE_CONFIG.address.addressCountry,
        },
        hasMap: SITE_CONFIG.address.mapsUrl,
        sameAs: [SITE_CONFIG.social.instagram],
        founder: { "@id": personId },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Servicios Dentales",
          itemListElement: SITE_CONFIG.services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "MedicalProcedure",
              name: service.name,
              description: service.description,
            },
          })),
        },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: SITE_CONFIG.doctor.name,
        honorificPrefix: SITE_CONFIG.doctor.honorificPrefix,
        jobTitle: SITE_CONFIG.doctor.title,
        image: resolveAssetUrl(SITE_CONFIG.doctorImage, site),
        url: baseUrl,
        sameAs: [SITE_CONFIG.social.instagram],
        worksFor: { "@id": clinicId },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: baseUrl,
        name: SITE_CONFIG.name,
        description: SITE_CONFIG.defaultDescription,
        inLanguage: SITE_CONFIG.language,
        publisher: { "@id": clinicId },
      },
    ],
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>,
  site?: URL | string
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: normalizeCanonicalUrl(item.path, site),
    })),
  };
}

export function buildBlogPostingSchema(
  post: {
    title: string;
    description: string;
    slug: string;
    image?: string;
    author?: string;
    date?: string;
    tag?: string;
  },
  site?: URL | string
) {
  const baseUrl = normalizeCanonicalUrl("/", site);
  const postUrl = normalizeCanonicalUrl(`/blog/${post.slug}`, site);
  const isoDate = parseSpanishDateToISO(post.date);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    headline: post.title,
    description: post.description,
    image: resolveAssetUrl(post.image || SITE_CONFIG.defaultOgImage, site),
    inLanguage: SITE_CONFIG.language,
    articleSection: post.tag || "Salud Bucal",
    ...(isoDate ? { datePublished: isoDate, dateModified: isoDate } : {}),
    author: {
      "@type": "Person",
      name: post.author || SITE_CONFIG.name,
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.legalName,
      logo: {
        "@type": "ImageObject",
        url: resolveAssetUrl(SITE_CONFIG.logo, site),
      },
    },
  };
}

