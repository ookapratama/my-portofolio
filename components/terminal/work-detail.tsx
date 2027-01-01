"use client";

import Image from "next/image";
import Link from "next/link";

import { useLanguageStore } from "@/app/store/use-language";
import { ExternalLink } from "@/components/terminal/external-link";
import { Section } from "@/components/terminal/section";
import { Experiences, type ExperienceInterface } from "@/config/experience";
import { translations } from "@/config/translations";
import { useCurrentMonth } from "@/hooks/use-current-month";
import { formatPeriod, projectDuration } from "@/lib/work";

const BULLET =
  "relative pl-5 before:absolute before:left-0 before:text-muted-foreground before:content-['-']";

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

interface ImageLinkProps {
  image: ExperienceInterface["companyLogoImg"];
  alt: string;
  sizes: string;
  isEager?: boolean;
}

function ImageLink({ image, alt, sizes, isEager }: ImageLinkProps) {
  const { language } = useLanguageStore();
  const href = typeof image === "string" ? image : image.src;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block border-2 border-border"
    >
      <Image
        src={image}
        alt={alt}
        width={1280}
        height={720}
        sizes={sizes}
        loading={isEager ? "eager" : "lazy"}
        className="h-auto w-full"
      />
      <span className="sr-only">
        {" "}
        {translations[language].shell.newTab}
      </span>
    </a>
  );
}

function PageImages({ title, images }: { title: string; images: string[] }) {
  const { language } = useLanguageStore();
  const t = translations[language].work;

  if (images.length === 0) return null;

  return (
    <ul className="mt-3 grid items-start gap-4 sm:grid-cols-2">
      {images.map((image, index) => (
        <li key={image}>
          <ImageLink
            image={image}
            alt={`${t.screenshotAlt} ${title} ${index + 1}`}
            sizes="(min-width: 640px) 50vw, 100vw"
          />
        </li>
      ))}
    </ul>
  );
}

function PageList({ pages }: { pages: ExperienceInterface["pagesInfoArr"] }) {
  return (
    <ul className="space-y-8">
      {pages.map((page) => (
        <li key={page.title}>
          <h3 lang="en" className="font-pixel text-base">
            {page.title}
          </h3>
          {page.description && (
            <p
              lang="en"
              className="max-w-prose leading-relaxed text-muted-foreground"
            >
              {page.description}
            </p>
          )}
          <PageImages title={page.title} images={page.imgArr} />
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
      <div className="mt-6 max-w-prose">
        <ImageLink
          key={exp.id}
          image={exp.companyLogoImg}
          alt={`${t.coverAlt} ${exp.companyName}`}
          sizes="(min-width: 768px) 65ch, 100vw"
          isEager
        />
      </div>

      <Section title={t.description}>
        <div lang="en" className="max-w-prose space-y-4 leading-relaxed">
          {exp.descriptionDetails.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <ul lang="en" className="mt-4 max-w-prose space-y-2 leading-relaxed">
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
