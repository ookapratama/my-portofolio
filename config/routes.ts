export interface NavItem {
  title: string;
  href: string;
  cmd: string;
  disabled?: boolean;
}

export interface RoutesConfig {
  mainNav: NavItem[];
}

export const routesConfig: RoutesConfig = {
  mainNav: [
    {
      title: "About Me",
      href: "/about",
      cmd: "about",
    },
    {
      title: "Work",
      href: "/work",
      cmd: "work",
    },
    {
      title: "GitHub",
      href: "/github",
      cmd: "github",
    },
    {
      title: "Contact",
      href: "/contact",
      cmd: "contact",
    },
  ],
};
