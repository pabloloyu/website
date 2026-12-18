import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { inter } from "@/lib/fonts";
import { COMPANIES, SITE_URL, SITE_NAME, SOCIAL_LINKS, WHATSAPP_URL } from "@/lib/constants";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WebsiteAnalytics from "@/components/layout/WebsiteAnalytics";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  const socialImage = {
    url: `/images/nocoda-empresas-${locale}.jpg`,
    width: 1200, height: 630,
    alt: locale === "es"
      ? "NoCoda, ingeniería de software e IA. Lumis y Uopi son empresas de NoCoda."
      : "NoCoda, software and AI engineering. Lumis and Uopi are NoCoda companies.",
  };

  return {
    title: t("title"),
    description: t("description"),
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: {
        es: `${SITE_URL}/es`,
        en: `${SITE_URL}/en`,
        "x-default": `${SITE_URL}/es`,
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `${SITE_URL}/${locale}`,
      siteName: SITE_NAME,
      locale: locale === "es" ? "es_AR" : "en_US",
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      images: [socialImage],
      title: t("title"),
      description: t("description"),
    },
    robots: { index: true, follow: true },
    icons: {
      icon: "/favicon.png?v=original",
      apple: "/favicon.png?v=original",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const { Navbar: navMessages } = await getMessages();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      locale === "es"
        ? "Estudio de ingeniería que construye software, infraestructura y sistemas de IA junto a los equipos que los usan."
        : "An engineering studio building software, infrastructure and AI systems alongside the teams that use them.",
    subOrganization: Object.values(COMPANIES).map(({ name, url }) => ({
      "@type": "Organization", name, url,
    })),
    sameAs: [SOCIAL_LINKS.linkedin, SOCIAL_LINKS.youtube],
  };

  return (
    <html
      lang={locale}
      className={`${inter.variable} antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-bg-primary text-text-primary">
        <a className="skip-link" href="#main-content">{locale === "es" ? "Saltar al contenido" : "Skip to content"}</a>
        <NextIntlClientProvider messages={{ Navbar: navMessages }}>
          <Navbar />
          {children}
          <Footer />
        </NextIntlClientProvider>
        <a
          className="studio-whatsapp"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={locale === "es" ? "Escribile a Pablo por WhatsApp" : "Message Pablo on WhatsApp"}
        />
        {process.env.NOCODA_METRICS_INGEST_URL && process.env.NOCODA_METRICS_SECRET && <WebsiteAnalytics />}
      </body>
    </html>
  );
}
