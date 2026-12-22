import { GithubView } from "@/components/terminal/github-view";
import { siteConfig } from "@/config/site";
import { getGithubSnapshot } from "@/lib/github-snapshot";

export const revalidate = 3600;

export default async function GithubPage() {
  const { calendar, repos } = await getGithubSnapshot();

  return (
    <GithubView
      calendar={calendar}
      repos={repos}
      profileUrl={siteConfig.links.github}
    />
  );
}
