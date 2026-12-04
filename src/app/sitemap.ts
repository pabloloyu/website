import type { MetadataRoute } from "next";
import { DATA_CENTERS_PATH, INDUSTRIES_PATH, SITE_URL } from "@/lib/constants";
import { industrySlugs } from "@/lib/industries";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/es`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      alternates: {
        languages: {
          es: `${SITE_URL}/es`,
          en: `${SITE_URL}/en`,
        },
      },
    },
    {
      url: `${SITE_URL}/en`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}${DATA_CENTERS_PATH}`,
      alternates: {
        languages: {
          es: `${SITE_URL}${DATA_CENTERS_PATH}`,
          en: `${SITE_URL}/en${DATA_CENTERS_PATH}`,
        },
      },
    },
    {
      url: `${SITE_URL}/en${DATA_CENTERS_PATH}`,
      alternates: {
        languages: {
          es: `${SITE_URL}${DATA_CENTERS_PATH}`,
          en: `${SITE_URL}/en${DATA_CENTERS_PATH}`,
        },
      },
    },
    ...industrySlugs.flatMap((slug) => {
      const path = `${INDUSTRIES_PATH}/${slug}`;
      const languages = { es: `${SITE_URL}/es${path}`, en: `${SITE_URL}/en${path}` };

      return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
    }),
  ];
}
