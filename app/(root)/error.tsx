"use client";

import { useEffect } from "react";

import { ErrorView } from "@/components/terminal/error-view";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorView kind="error" onRetry={reset} />;
}
