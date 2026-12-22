"use client";

import Link from "next/link";

import { useLanguageStore } from "@/app/store/use-language";
import { Prompt } from "@/components/terminal/prompt";
import { Experiences } from "@/config/experience";
import { translations } from "@/config/translations";
import { endTime, formatPeriod } from "@/lib/work";

const sorted = [...Experiences].sort((a, b) => endTime(b) - endTime(a));

export function WorkList({ embedded = false }: { embedded?: boolean }) {
  const { language } = useLanguageStore();
  const t = translations[language].work;
  const present = translations[language].experience.present.toLowerCase();

  return (
    <>
      {!embedded && (
        <Prompt as="h1" srLabel={translations[language].nav.experience}>
          ls -l work/
        </Prompt>
      )}
      {sorted.length === 0 ? (
        <p className="mt-4 text-muted-foreground">{t.empty}</p>
      ) : (
        <ul className="mt-4">
          {sorted.map((exp) => (
            <li key={exp.id} className="mb-6">
              <p className="font-medium">
                <Link href={`/work/${exp.id}`}>{exp.companyName}</Link>
              </p>
              <p className="text-muted-foreground">
                {formatPeriod(exp, present)} · {exp.category.join(" · ")}
              </p>
              <p className="max-w-prose">{exp.shortDescription}</p>
              <p className="text-muted-foreground">
                {exp.techStack.join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
