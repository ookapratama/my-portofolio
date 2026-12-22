"use client";

import { useLanguageStore } from "@/app/store/use-language";
import { ContactForm } from "@/components/terminal/contact-form";
import { ExternalLink } from "@/components/terminal/external-link";
import { KeyValue } from "@/components/terminal/key-value";
import { Prompt } from "@/components/terminal/prompt";
import { Section } from "@/components/terminal/section";
import { SocialLinks } from "@/config/socials";
import { translations } from "@/config/translations";

const DIRECT = ["gmail", "github", "linkedin"];

export function ContactContent({ embedded = false }: { embedded?: boolean }) {
  const { language } = useLanguageStore();
  const t = translations[language].contact;

  const direct = SocialLinks.filter((item) =>
    DIRECT.includes(item.name.toLowerCase()),
  ).map((item) => ({
    key: item.name.toLowerCase(),
    value: <ExternalLink href={item.link}>{item.username}</ExternalLink>,
  }));

  return (
    <>
      {!embedded && (
        <Prompt as="h1" srLabel={translations[language].nav.contact}>
          ./contact.sh
        </Prompt>
      )}
      <p className="mt-3 max-w-prose text-muted-foreground">{t.desc}</p>

      <ContactForm />

      <Section title={t.direct}>
        <KeyValue items={direct} />
      </Section>
    </>
  );
}
