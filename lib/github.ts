import { GITHUB_ACCOUNTS, CalendarResponse } from "@/config/constants";

type GithubGraphQLResponse = {
  data: { user: CalendarResponse | null };
};

const GITHUB_USER_ENDPOINT = "https://api.github.com/graphql";

const GITHUB_USER_QUERY = `query($username: String!) {
  user(login: $username) {
    contributionsCollection {
      contributionCalendar {
        colors  
        totalContributions
        months {
          firstDay
          name
          totalWeeks
        }
        weeks {
          contributionDays {
            contributionCount
            date
            color
            contributionLevel
          }
          firstDay
        }
      }
    }
  }
}`;

export const fetchGithubData = async (
  username: string | undefined,
  token: string | undefined,
) => {
  const response = await fetch(GITHUB_USER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `bearer ${token}`,
    },
    body: JSON.stringify({
      query: GITHUB_USER_QUERY,
      variables: {
        username: username,
      },
    }),
    next: { revalidate: 3600 },
  });

  const status: number = response.status;
  const responseJson: GithubGraphQLResponse | undefined = await response
    .json()
    .catch(() => undefined);
  const dataJson = responseJson?.data;

  return status >= 400
    ? { status, data: {} }
    : { status, data: dataJson?.user ?? {} };
};

export interface RecentRepo {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  pushedAt: string;
}

const GITHUB_REPOS_QUERY = `query($username: String!) {
  user(login: $username) {
    repositories(
      first: 6
      privacy: PUBLIC
      ownerAffiliations: OWNER
      isFork: false
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      nodes {
        name
        description
        url
        stargazerCount
        pushedAt
        primaryLanguage { name }
      }
    }
  }
}`;

type RepoNode = {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  pushedAt: string;
  primaryLanguage: { name: string } | null;
};

// Public repositories only. Private repos are intentionally excluded: only
// their contribution *count* is shown elsewhere, never names or details.
export const fetchRecentRepos = async (
  username: string | undefined,
  token: string | undefined,
): Promise<{ status: number; repos: RecentRepo[] }> => {
  try {
    const response = await fetch(GITHUB_USER_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `bearer ${token}`,
      },
      body: JSON.stringify({
        query: GITHUB_REPOS_QUERY,
        variables: { username },
      }),
      next: { revalidate: 3600 },
    });

    const json: { data?: { user?: { repositories?: { nodes?: RepoNode[] } } } } | undefined =
      await response.json().catch(() => undefined);
    const nodes = json?.data?.user?.repositories?.nodes;

    if (response.status >= 400 || !nodes) {
      return { status: response.status, repos: [] };
    }

    return {
      status: response.status,
      repos: nodes.map((node) => ({
        name: node.name,
        description: node.description,
        url: node.url,
        language: node.primaryLanguage?.name ?? null,
        stars: node.stargazerCount,
        pushedAt: node.pushedAt,
      })),
    };
  } catch {
    return { status: 502, repos: [] };
  }
};

export const getRecentRepos = async (type: string) => {
  const account = GITHUB_ACCOUNTS.find(
    (account) => account?.type === type && account?.is_active,
  );

  if (!account) throw new Error("Invalid user type");

  return await fetchRecentRepos(account.username, account.token);
};

export const getContribution = async (type: string) => {
  const account = GITHUB_ACCOUNTS.find(
    (account) => account?.type === type && account?.is_active,
  );

  if (!account) throw new Error("Invalid user type");

  const { username, token } = account;
  return await fetchGithubData(username, token);
};
