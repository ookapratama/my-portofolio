import { Metadata } from "next";

import { pagesConfig } from "@/config/pages";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: pagesConfig.experience.metadata.title,
  description: pagesConfig.experience.metadata.description,
  alternates: {
    canonical: `${siteConfig.url}/work`,
  },
  openGraph: {
    title: pagesConfig.experience.metadata.title,
    description: pagesConfig.experience.metadata.description,
    url: `${siteConfig.url}/work`,
  },
};

export default function WorkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
