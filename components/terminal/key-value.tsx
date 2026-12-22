import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface KeyValueItem {
  key: string;
  value: ReactNode;
}

interface KeyValueProps {
  items: KeyValueItem[];
  className?: string;
}

export function KeyValue({ items, className }: KeyValueProps) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.key} className="contents">
          <dt className="text-muted-foreground">{item.key}</dt>
          <dd className="break-words">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
