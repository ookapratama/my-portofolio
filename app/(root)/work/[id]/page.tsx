import { type Metadata } from "next";
import { notFound } from "next/navigation";

import { WorkDetail } from "@/components/terminal/work-detail";
import { Experiences } from "@/config/experience";
import { siteConfig } from "@/config/site";

interface WorkDetailPageProps {
  params: Promise<{ id: string }>;
}

// Unknown ids are answered by app/not-found.tsx (full shell, server-rendered).
export const dynamicParams = false;

export function generateStaticParams() {
  return Experiences.map((exp) => ({ id: exp.id }));
}

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const exp = Experiences.find((item) => item.id === id);

  if (!exp) {
    return { title: `Work | ${siteConfig.authorName}` };
  }

  const title = `${exp.companyName} | ${siteConfig.authorName}`;
  const url = `${siteConfig.url}/work/${exp.id}`;

  return {
    title,
    description: exp.shortDescription,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: exp.shortDescription,
      type: "article",
      url,
    },
  };
}

export default async function WorkDetailPage({ params }: WorkDetailPageProps) {
  const { id } = await params;

  if (!Experiences.some((item) => item.id === id)) notFound();

  return <WorkDetail id={id} />;
}
