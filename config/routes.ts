export interface NavItem {
  key: "projects" | "experience" | "contact";
  href: string;
}

export interface RoutesConfig {
  mainNav: NavItem[];
}

export const routesConfig: RoutesConfig = {
  mainNav: [
    { key: "projects", href: "/#projects" },
    { key: "experience", href: "/#experience" },
    { key: "contact", href: "/#contact" },
  ],
};
