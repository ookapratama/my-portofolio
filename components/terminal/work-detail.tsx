"use client";

import Link from "next/link";
import { type ReactNode } from "react";

import { useLanguageStore } from "@/app/store/use-language";
import { ExternalLink } from "@/components/terminal/external-link";
import { KeyValue } from "@/components/terminal/key-value";
import { Prompt } from "@/components/terminal/prompt";
import { Section } from "@/components/terminal/section";
import { Experiences } from "@/config/experience";
import { translations } from "@/config/translations";
import { formatPeriod } from "@/lib/work";

const BULLET = "before:mr-2 before:text-muted-foreground before:content-['-']";

export function WorkDetail({ id }: { id: string }) {
  const { language } = useLanguageStore();
  const t = translations[language].work;
  const present = translations[language].experience.present.toLowerCase();
  const exp = Experiences.find((item) => item.id === id);

  if (!exp) return null;

  const links: { key: string; value: ReactNode }[] = [];
  if (exp.githubLink) {
    links.push({
      key: t.source,
      value: (
        <ExternalLink href={exp.githubLink}>{exp.githubLink}</ExternalLink>
      ),
    });
  }
  if (exp.websiteLink) {
    links.push({
      key: t.live,
      value: (
        <ExternalLink href={exp.websiteLink}>{exp.websiteLink}</ExternalLink>
      ),
    });
  }

  return (
    <>
      <p className="mb-4">
        <Link href="/work">[{t.back}]</Link>
      </p>
      <Prompt as="h1" srLabel={exp.companyName}>
        cat work/{exp.id}.md
      </Prompt>

      <div className="mt-3">
        <p className="text-lg font-medium">{exp.companyName}</p>
        <p className="text-muted-foreground">
          <time dateTime={exp.startDate.toISOString()}>
            {formatPeriod(exp, present)}
          </time>{" "}
          · {exp.category.join(" · ")}
        </p>
      </div>

      {links.length > 0 && <KeyValue className="mt-3" items={links} />}

      <Section title={t.description}>
        <div className="max-w-prose space-y-3">
          {exp.descriptionDetails.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-4 max-w-prose">
          {exp.descriptionDetails.bullets.map((bullet, index) => (
            <li key={index} className={BULLET}>
              {bullet}
            </li>
          ))}
        </ul>
      </Section>

      <Section title={translations[language].experience.techStack}>
        <p>{exp.techStack.join(", ")}</p>
      </Section>

      {exp.pagesInfoArr.length > 0 && (
        <Section title={t.pages}>
          <ul>
            {exp.pagesInfoArr.map((page) => (
              <li key={page.title} className="mb-3">
                <p className="font-medium">{page.title}</p>
                {page.description && (
                  <p className="max-w-prose text-muted-foreground">
                    {page.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <p className="mt-10">
        <Link href="/work">[{t.back}]</Link>
      </p>
    </>
  );
}
