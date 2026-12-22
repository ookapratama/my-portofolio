import { SPIDER_PATH, SPIDER_SIZE } from "@/lib/avatar";
import { cn } from "@/lib/utils";

// Decorative logo: hidden from assistive tech, coloured by the surrounding
// text colour. Sizes should be whole multiples of the 33px grid (66, 99, ...)
// so every pixel lands on the device pixel grid.
export function SpiderLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${SPIDER_SIZE} ${SPIDER_SIZE}`}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      className={cn("shrink-0 fill-current text-foreground", className)}
    >
      <path d={SPIDER_PATH} />
    </svg>
  );
}
