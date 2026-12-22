import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";

import { LangSync } from "./lang-sync";

beforeEach(() => {
  useLanguageStore.setState({ language: "en" });
  document.documentElement.lang = "";
});

describe("LangSync", () => {
  it("sets <html lang> from the stored language", () => {
    render(<LangSync />);

    expect(document.documentElement.lang).toBe("en");
  });

  it("follows later language changes", () => {
    render(<LangSync />);
    act(() => useLanguageStore.getState().setLanguage("id"));

    expect(document.documentElement.lang).toBe("id");
    act(() => useLanguageStore.getState().toggleLanguage());
    expect(document.documentElement.lang).toBe("en");
  });

  it("renders nothing visible", () => {
    const { container } = render(<LangSync />);

    expect(container).toBeEmptyDOMElement();
  });
});
