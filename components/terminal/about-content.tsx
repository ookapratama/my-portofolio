"use client";

import Link from "next/link";
import { type ReactNode } from "react";

import { useLanguageStore } from "@/app/store/use-language";
import { ExternalLink } from "@/components/terminal/external-link";
import { Prompt } from "@/components/terminal/prompt";
import { Section } from "@/components/terminal/section";
import { careerExperiences } from "@/config/career";
import { CERTIFICATION } from "@/config/certificate";
import { ABOUT_CONTENT } from "@/config/constants";
import { EDUCATION } from "@/config/education";
import { ORGANIZATION } from "@/config/organization";
import { siteConfig } from "@/config/site";
import { translations } from "@/config/translations";

interface EntryProps {
  title: ReactNode;
  meta: string;
  period: string;
  link?: ReactNode;
}

function Entry({ title, meta, period, link }: EntryProps) {
  return (
    <li className="mb-4">
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground">{meta}</p>
      <p className="text-muted-foreground">
        {period}
        {link ? <> · {link}</> : null}
      </p>
    </li>
  );
}

const sortedCareer = [...careerExperiences].sort(
  (a, b) =>
    Number(!b.endDate) - Number(!a.endDate) ||
    b.startDate.localeCompare(a.startDate),
);

export function AboutContent({ embedded = false }: { embedded?: boolean }) {
  const { language } = useLanguageStore();
  const t = translations[language].about;
  const present = translations[language].experience.present.toLowerCase();

  const years = (start: number, end: number | null) =>
    start === end ? `${start}` : `${start} → ${end ?? present}`;

  return (
    <>
      {!embedded && (
        <Prompt as="h1" srLabel={translations[language].nav.about}>
          cat about.md
        </Prompt>
      )}

      <div
        className="mt-3 max-w-prose space-y-4"
        dangerouslySetInnerHTML={{ __html: ABOUT_CONTENT[language] }}
      />
      <p className="mt-4">
        <ExternalLink
          href={siteConfig.resumeUrl}
        >{`[${t.resume}]`}</ExternalLink>
      </p>

      <Section title={t.career}>
        <ul>
          {sortedCareer.map((item) => (
            <Entry
              key={item.id}
              title={
                item.companyUrl ? (
                  item.companyUrl.startsWith("/") ? (
                    <Link href={item.companyUrl}>{item.position}</Link>
                  ) : (
                    <ExternalLink href={item.companyUrl}>
                      {item.position}
                    </ExternalLink>
                  )
                ) : (
                  item.position
                )
              }
              meta={`${item.company} · ${item.location} · ${item.locationType} · ${item.type}`}
              period={`${item.startDate} → ${item.endDate || present}`}
            />
          ))}
        </ul>
      </Section>

      <Section title={t.education}>
        <ul>
          {EDUCATION.map((item) => (
            <Entry
              key={item.school}
              title={
                <ExternalLink href={item.link}>{item.school}</ExternalLink>
              }
              meta={`${item.major} · ${item.degree} · ${item.location}`}
              period={years(item.start_year, item.end_year)}
            />
          ))}
        </ul>
      </Section>

      <Section title={t.organization}>
        <ul>
          {ORGANIZATION.map((item) => (
            <Entry
              key={item.name}
              title={<ExternalLink href={item.link}>{item.name}</ExternalLink>}
              meta={`${item.type} · ${item.focus} · ${item.location}`}
              period={years(item.start_year, item.end_year)}
            />
          ))}
        </ul>
      </Section>

      <Section title={t.certificate}>
        <ul>
          {CERTIFICATION.map((item) => (
            <Entry
              key={item.name}
              title={item.name}
              meta={`${item.type} · ${item.focus} · ${item.location}`}
              period={years(item.start_year, item.end_year)}
              link={
                <ExternalLink href={item.link}>{t.credential}</ExternalLink>
              }
            />
          ))}
        </ul>
      </Section>
    </>
  );
}
