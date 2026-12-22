"use client";

import { ExternalLink } from "@/components/terminal/external-link";
import { KeyValue } from "@/components/terminal/key-value";
import { currentlyLearning } from "@/config/learning";
import { siteConfig } from "@/config/site";
import { SocialLinks } from "@/config/socials";

export function LinksBlock() {
  const items = [
    {
      key: "resume",
      value: (
        <ExternalLink href={siteConfig.resumeUrl}>
          {siteConfig.resumeUrl.replace(/^https?:\/\//, "")}
        </ExternalLink>
      ),
    },
    ...SocialLinks.map((item) => ({
      key: item.name.toLowerCase(),
      value: <ExternalLink href={item.link}>{item.username}</ExternalLink>,
    })),
  ];

  return <KeyValue items={items} />;
}

export function LearningBlock() {
  return (
    <ul>
      {currentlyLearning.map((item) => (
        <li
          key={item}
          className="before:mr-2 before:text-muted-foreground before:content-['-']"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
