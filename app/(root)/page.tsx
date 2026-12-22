import { Metadata } from "next";
import Script from "next/script";

import { HomeTerminal } from "@/components/terminal/home-terminal";
import { siteConfig } from "@/config/site";
import { getGithubSnapshot } from "@/lib/github-snapshot";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `Ooka Pratama | Developer Portfolio`,
  description: siteConfig.description,
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: "Ooka Pratama | Developer",
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: "Ooka Pratama Portfolio",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "Ooka Pratama Portfolio Overview",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
};

export default async function IndexPage() {
  const { calendar, repos } = await getGithubSnapshot();

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.authorName,
    url: siteConfig.url,
    image: siteConfig.ogImage,
    jobTitle: "Developer",
    worksFor: {
      "@type": "Organization",
      name: "Freelance / Independent Developer",
    },
    sameAs: [siteConfig.links.github, siteConfig.links.instagram],
    description: siteConfig.description,
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Ooka Pratama Portfolio",
    url: siteConfig.url,
    description: siteConfig.description,
    author: {
      "@type": "Person",
      name: siteConfig.authorName,
    },
  };

  return (
    <>
      <Script
        id="schema-person"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <Script
        id="schema-website"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <HomeTerminal calendar={calendar} repos={repos} />
    </>
  );
}
