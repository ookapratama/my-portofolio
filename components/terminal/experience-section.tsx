"use client";

import Link from "next/link";
import { type ReactNode } from "react";

import { useLanguageStore } from "@/app/store/use-language";
import { ExternalLink } from "@/components/terminal/external-link";
import { Section } from "@/components/terminal/section";
import { careerExperiences } from "@/config/career";
import { CERTIFICATION } from "@/config/certificate";
import { EDUCATION } from "@/config/education";
import { ORGANIZATION } from "@/config/organization";
import { translations } from "@/config/translations";
import { useCurrentMonth } from "@/hooks/use-current-month";
import { monthDuration, withDuration, yearDuration } from "@/lib/duration";

interface EntryProps {
  title: ReactNode;
  meta: ReactNode;
  period: string;
  link?: ReactNode;
}

const sortedCareer = [...careerExperiences].sort(
  (a, b) =>
    Number(!b.endDate) - Number(!a.endDate) ||
    b.startDate.localeCompare(a.startDate),
);

function Entry({ title, meta, period, link }: EntryProps) {
  return (
    <li className="border-l-2 border-border pl-4">
      <p className="font-bold">{title}</p>
      <p className="text-sm text-muted-foreground">{meta}</p>
      <p className="text-sm text-muted-foreground">{period}</p>
      {link}
    </li>
  );
}

function CareerTitle({ position, url }: { position: string; url?: string }) {
  if (!url) return <>{position}</>;
  if (url.startsWith("/")) {
    return (
      <Link href={url} className="tap">
        {position}
      </Link>
    );
  }
  return (
    <ExternalLink href={url} className="tap">
      {position}
    </ExternalLink>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-8">
      <h3 className="mb-4 font-pixel text-base">{title}</h3>
      <ul className="space-y-4">{children}</ul>
    </div>
  );
}

function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="card mb-4">
      <summary className="min-h-[44px] cursor-pointer font-pixel text-base leading-[44px]">
        {title}
      </summary>
      <ul className="mt-4 space-y-4">{children}</ul>
    </details>
  );
}

function useYears() {
  const { language } = useLanguageStore();
  const { present, duration } = translations[language].timeline;
  const currentMonth = useCurrentMonth();
  const currentYear = currentMonth ? Number(currentMonth.slice(0, 4)) : null;

  return (start: number, end: number | null) =>
    withDuration(
      start === end ? `${start}` : `${start} → ${end ?? present}`,
      yearDuration(start, end ?? currentYear, duration),
    );
}

function History() {
  const { language } = useLanguageStore();
  const t = translations[language].timeline;
  const years = useYears();
  const currentMonth = useCurrentMonth();

  return (
    <>
      <Group title={t.career}>
        {sortedCareer.map((item) => (
          <Entry
            key={item.id}
            title={
              <span lang="en">
                <CareerTitle position={item.position} url={item.companyUrl} />
              </span>
            }
            meta={
              <>
                {item.company} · {item.location} ·{" "}
                <span lang="en">
                  {item.locationType} · {item.type}
                </span>
              </>
            }
            period={withDuration(
              `${item.startDate} → ${item.endDate || t.present}`,
              monthDuration(
                item.startDate,
                item.endDate || currentMonth,
                t.duration,
              ),
            )}
          />
        ))}
      </Group>
      <Group title={t.education}>
        {EDUCATION.map((item) => (
          <Entry
            key={item.school}
            title={
              <ExternalLink href={item.link} className="tap">
                {item.school}
              </ExternalLink>
            }
            meta={`${item.major} · ${item.degree} · ${item.location}`}
            period={years(item.start_year, item.end_year)}
          />
        ))}
      </Group>
    </>
  );
}

function Extras() {
  const { language } = useLanguageStore();
  const t = translations[language].timeline;
  const years = useYears();

  return (
    <>
      <Disclosure title={t.organization}>
        {ORGANIZATION.map((item) => (
          <Entry
            key={item.name}
            title={
              <ExternalLink href={item.link} className="tap">
                {item.name}
              </ExternalLink>
            }
            meta={`${item.type} · ${item.focus} · ${item.location}`}
            period={years(item.start_year, item.end_year)}
          />
        ))}
      </Disclosure>
      <Disclosure title={t.certificate}>
        {CERTIFICATION.map((item) => (
          <Entry
            key={item.name}
            title={item.name}
            meta={`${item.type} · ${item.focus} · ${item.location}`}
            period={years(item.start_year, item.end_year)}
            link={
              <ExternalLink href={item.link} className="tap">
                {t.credential}
              </ExternalLink>
            }
          />
        ))}
      </Disclosure>
    </>
  );
}

export function ExperienceSection() {
  const { language } = useLanguageStore();

  return (
    <Section id="experience" title={translations[language].timeline.title}>
      <History />
      <Extras />
    </Section>
  );
}
