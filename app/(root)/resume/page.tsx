import { redirect } from "next/navigation";

import { siteConfig } from "@/config/site";

export default function ResumePage() {
  redirect(process.env.NEXT_PUBLIC_RESUME_LINK || siteConfig.resumeUrl);
}
