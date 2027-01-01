"use client";

import Link from "next/link";

import { useLanguageStore } from "@/app/store/use-language";
import { ExternalLink } from "@/components/terminal/external-link";
import { Section } from "@/components/terminal/section";
import { Experiences, type ExperienceInterface } from "@/config/experience";
import { translations } from "@/config/translations";
import { useCurrentMonth } from "@/hooks/use-current-month";
import { formatPeriod, projectDuration } from "@/lib/work";

const BULLET = "before:mr-2 before:text-muted-foreground before:content-['-']";

function ProjectLinks({ exp }: { exp: ExperienceInterface }) {
  const { language } = useLanguageStore();
  const t = translations[language].work;
  const links = [
    { label: t.source, href: exp.githubLink },
    { label: t.live, href: exp.websiteLink },
  ];

  return (
    <div className="mt-4 flex flex-wrap gap-4">
      {links.map(
        ({ label, href }) =>
          href && (
            <ExternalLink key={label} href={href} className="btn">
              {label}
            </ExternalLink>
          ),
      )}
    </div>
  );
}

function PageList({ pages }: { pages: ExperienceInterface["pagesInfoArr"] }) {
  return (
    <ul className="space-y-4">
      {pages.map((page) => (
        <li key={page.title} lang="en">
          <h3 className="font-pixel text-base">{page.title}</h3>
          {page.description && (
            <p className="max-w-prose text-muted-foreground">
              {page.description}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function BackLink() {
  const { language } = useLanguageStore();

  return (
    <Link href="/#projects" className="btn">
      {translations[language].work.back}
    </Link>
  );
}

export function WorkDetail({ id }: { id: string }) {
  const { language } = useLanguageStore();
  const t = translations[language].work;
  const exp = Experiences.find((item) => item.id === id);
  const currentMonth = useCurrentMonth();

  if (!exp) return null;

  const { present, duration } = translations[language].timeline;
  const total = projectDuration(exp, currentMonth, duration);

  return (
    <>
      <p className="mb-8">
        <BackLink />
      </p>
      <h1 className="font-pixel text-[32px] leading-tight">
        {exp.companyName}
      </h1>
      <p className="text-muted-foreground">
        <time dateTime={exp.startDate.toISOString()}>
          {formatPeriod(exp, present)}
        </time>
        {total && ` (${total})`}{" "}
        · <span lang="en">{exp.category.join(" · ")}</span>
      </p>
      <ProjectLinks exp={exp} />

      <Section title={t.description}>
        <div lang="en" className="max-w-prose space-y-3">
          {exp.descriptionDetails.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <ul lang="en" className="mt-4 max-w-prose">
          {exp.descriptionDetails.bullets.map((bullet, index) => (
            <li key={index} className={BULLET}>
              {bullet}
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t.techStack}>
        <p>{exp.techStack.join(", ")}</p>
      </Section>

      {exp.pagesInfoArr.length > 0 && (
        <Section title={t.pages}>
          <PageList pages={exp.pagesInfoArr} />
        </Section>
      )}

      <p className="mt-12">
        <BackLink />
      </p>
    </>
  );
}
