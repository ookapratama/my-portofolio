import { SpiderLogo } from "@/components/terminal/spider-logo";
import { getProfileRows, profile } from "@/config/profile";
import { cn } from "@/lib/utils";

// Greyscale swatches, brightest to dimmest (the palette is black and white).
const PALETTE = [
  "text-foreground",
  "text-muted-foreground",
  "text-input",
  "text-border",
];

// fastfetch-style summary: a small pixel logo on the left, key/value facts on
// the right. Purely presentational.
export function FetchPanel({ className }: { className?: string }) {
  const rows = getProfileRows();
  const title = `${profile.user}@${profile.host}`;

  return (
    <div
      className={cn("flex flex-wrap items-start gap-x-6 gap-y-4", className)}
    >
      {/* 2x and 3x the 33px grid, so pixels stay perfectly sharp. */}
      <SpiderLogo className="h-[66px] w-[66px] sm:h-[99px] sm:w-[99px]" />

      <div className="min-w-0 flex-1 basis-56">
        <p className="font-medium">
          <span className="text-primary">{profile.user}</span>
          <span className="text-muted-foreground">@</span>
          <span className="text-primary">{profile.host}</span>
        </p>
        <p aria-hidden="true" className="text-muted-foreground">
          {"─".repeat(title.length)}
        </p>
        <dl className="mt-1 grid grid-cols-[max-content_1fr] gap-x-4">
          {rows.map((row) => (
            <div key={row.key} className="contents">
              <dt className="text-muted-foreground">{row.key}</dt>
              <dd className="break-words">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p aria-hidden="true" className="mt-3 flex">
          {PALETTE.map((color) => (
            <span key={color} className={color}>
              ███
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
