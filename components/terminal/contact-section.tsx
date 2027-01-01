"use client";

import { useLanguageStore } from "@/app/store/use-language";
import { ContactForm } from "@/components/terminal/contact-form";
import { ExternalLink } from "@/components/terminal/external-link";
import { Section } from "@/components/terminal/section";
import { SocialLinks } from "@/config/socials";
import { translations } from "@/config/translations";

const linkOf = (name: string) =>
  SocialLinks.find((item) => item.name.toLowerCase() === name)?.link ?? "";

export function ContactSection() {
  const { language } = useLanguageStore();
  const t = translations[language].contact;

  return (
    <Section id="contact" title={t.title}>
      <p className="mb-4 max-w-prose text-muted-foreground">{t.desc}</p>
      <ul className="mb-8 flex flex-wrap gap-4">
        <li>
          <a href={linkOf("gmail")} className="btn">
            {t.email}
          </a>
        </li>
        <li>
          <ExternalLink href={linkOf("linkedin")} className="btn">
            LinkedIn
          </ExternalLink>
        </li>
        <li>
          <ExternalLink href={linkOf("github")} className="btn">
            GitHub
          </ExternalLink>
        </li>
      </ul>
      <ContactForm />
    </Section>
  );
}
