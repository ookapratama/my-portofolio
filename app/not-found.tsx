import { ErrorView } from "@/components/terminal/error-view";
import { Shell } from "@/components/terminal/shell";

export default function NotFound() {
  return (
    <Shell>
      <ErrorView kind="notFound" />
    </Shell>
  );
}
