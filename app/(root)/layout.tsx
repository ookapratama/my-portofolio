import { Shell } from "@/components/terminal/shell";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return <Shell>{children}</Shell>;
}
