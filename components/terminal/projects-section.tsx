"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode, type Ref } from "react";

import { useLanguageStore } from "@/app/store/use-language";
import { Section } from "@/components/terminal/section";
import { Experiences, type ExperienceInterface } from "@/config/experience";
import { translations } from "@/config/translations";
import { useCurrentMonth } from "@/hooks/use-current-month";
import { withDuration } from "@/lib/duration";
import { endTime, formatPeriod, projectDuration } from "@/lib/work";

const FEATURED = [
  { id: "bbgtk-sulsel", summary: "bbgtk" },
  { id: "laptop-price-prediction-v1", summary: "laptop" },
  { id: "hewan-ar-skripsi", summary: "animalAr" },
] as const;

const featured = FEATURED.flatMap(({ id, summary }) => {
  const project = Experiences.find((item) => item.id === id);
  return project ? [{ project, summary }] : [];
});

const others = Experiences.filter(
  (item) => !featured.some(({ project }) => project.id === item.id),
).sort((a, b) => endTime(b) - endTime(a));

interface CardProps {
  project: ExperienceInterface;
  summary: ReactNode;
  hasImage?: boolean;
  linkRef?: Ref<HTMLAnchorElement>;
}

function ProjectCard({
  project,
  summary,
  hasImage,
  linkRef,
}: CardProps) {
  return (
    <li className="card card-press">
      {hasImage && typeof project.companyLogoImg === "string" && (
        <Image
          src={project.companyLogoImg}
          alt=""
          width={640}
          height={360}
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
          className="mb-4 aspect-video w-full object-cover"
        />
      )}
      <h3 className="font-pixel text-base">
        <Link ref={linkRef} href={`/work/${project.id}`} className="tap">
          {project.companyName}
        </Link>
      </h3>
      <p className="mb-2">{summary}</p>
      <p className="text-sm text-muted-foreground">
        {project.techStack.join(", ")}
      </p>
    </li>
  );
}

export function ProjectsSection() {
  const { language } = useLanguageStore();
  const t = translations[language].projects;
  const { present, duration } = translations[language].timeline;
  const currentMonth = useCurrentMonth();
  const [isExpanded, setIsExpanded] = useState(false);
  const firstExtraRef = useRef<HTMLAnchorElement>(null);
  const listId = useId();

  useEffect(() => {
    if (isExpanded) firstExtraRef.current?.focus();
  }, [isExpanded]);

  return (
    <Section id="projects" title={t.title}>
      <ul id={listId} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map(({ project, summary }, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            summary={t.summaries[summary]}
            hasImage
          />
        ))}
        {isExpanded &&
          others.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              summary={
                <>
                  {withDuration(
                    formatPeriod(project, present),
                    projectDuration(project, currentMonth, duration),
                  )}{" "}
                  ·{" "}
                  <span lang="en">{project.category.join(" · ")}</span>
                </>
              }
              linkRef={index === 0 ? firstExtraRef : undefined}
            />
          ))}
      </ul>
      {others.length > 0 && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={listId}
          onClick={() => setIsExpanded((value) => !value)}
          className="btn mt-6"
        >
          {isExpanded ? t.showLess : `${t.showAll} (${Experiences.length})`}
        </button>
      )}
    </Section>
  );
}
