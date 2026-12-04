import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Industries from "@/components/sections/Industries";
import ClientsWorld from "@/components/sections/ClientsWorld";
import HowWeWork from "@/components/sections/HowWeWork";
import WhyNoCoda from "@/components/sections/WhyNoCoda";
import CTASection from "@/components/sections/CTASection";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { Clients: clientMessages } = await getMessages();

  return (
    <main id="main-content" className="flex-1">
      <Hero />
      <Services />
      <Industries locale={locale} />
      <NextIntlClientProvider messages={{ Clients: clientMessages }}>
        <ClientsWorld />
      </NextIntlClientProvider>
      <HowWeWork />
      <WhyNoCoda />
      <CTASection />
    </main>
  );
}
