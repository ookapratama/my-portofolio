import { Metadata } from "next";

import { pagesConfig } from "@/config/pages";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: pagesConfig.dashboard.metadata.title,
  description: pagesConfig.dashboard.metadata.description,
  alternates: {
    canonical: `${siteConfig.url}/github`,
  },
  openGraph: {
    title: pagesConfig.dashboard.metadata.title,
    description: pagesConfig.dashboard.metadata.description,
    url: `${siteConfig.url}/github`,
  },
};

export default function GithubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
