import { currentlyLearning } from "@/config/learning";

export const profile = {
  user: "ooka",
  host: "portfolio",
  fullName: "Judhistira Ooka Pratama",
  role: "Developer",
  focus: ["backend", "machine learning", "automation"],
  stack: ["Python", "TypeScript", "PHP"],
  location: "Makassar, Indonesia",
};

export interface ProfileRow {
  key: string;
  value: string;
}

// Rows shown in the fastfetch-style panel. Everything here is derived from
// existing site content; edit `profile` / `learning` to change it.
export function getProfileRows(): ProfileRow[] {
  return [
    { key: "Name", value: profile.fullName },
    { key: "Role", value: profile.role },
    { key: "Focus", value: profile.focus.join(" · ") },
    { key: "Stack", value: profile.stack.join(" · ") },
    { key: "Learning", value: currentlyLearning.join(" · ") },
    { key: "Location", value: profile.location },
  ];
}
