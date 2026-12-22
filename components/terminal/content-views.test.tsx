import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";
import { Experiences } from "@/config/experience";
import { ROUTES } from "@/lib/terminal";

import { AboutContent } from "./about-content";
import { ErrorView } from "./error-view";
import { WorkDetail } from "./work-detail";
import { WorkList } from "./work-list";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));

beforeEach(() => {
  useLanguageStore.setState({ language: "en" });
});

describe("WorkList", () => {
  it("lists every project exactly once", () => {
    render(<WorkList />);

    for (const exp of Experiences) {
      expect(
        screen.getAllByRole("link", { name: exp.companyName }),
      ).toHaveLength(1);
    }
  });

  it("puts the ongoing project first and labels it as present", () => {
    render(<WorkList />);
    const items = screen.getAllByRole("listitem");

    expect(within(items[0]).getByRole("link")).toHaveTextContent(
      "Personal Portofolio",
    );
    expect(items[0]).toHaveTextContent("→ present");
    expect(screen.queryByText(/Invalid/)).not.toBeInTheDocument();
  });

  it("links every project to its detail page", () => {
    render(<WorkList />);

    for (const exp of Experiences) {
      expect(
        screen.getByRole("link", { name: exp.companyName }),
      ).toHaveAttribute("href", `/work/${exp.id}`);
    }
  });

  it("shows the standalone heading only when not embedded", () => {
    const { unmount } = render(<WorkList />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "ls -l work/",
    );
    unmount();

    render(<WorkList embedded />);
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });

  it("uses the Indonesian word for present", () => {
    useLanguageStore.setState({ language: "id" });
    render(<WorkList />);

    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("→ sekarang");
  });
});

describe("WorkDetail", () => {
  it("renders a project with its period, links and back navigation", () => {
    render(<WorkDetail id="my-porofolio" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Personal Portofolio" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/→ present/)).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "[back to work]" }),
    ).toHaveLength(2);
    for (const back of screen.getAllByRole("link", {
      name: "[back to work]",
    })) {
      expect(back).toHaveAttribute("href", "/work");
    }
    for (const link of screen.getAllByRole("link", { name: /^https:\/\// })) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
    }
  });

  it("renders no images, only text", () => {
    const { container } = render(<WorkDetail id="sair-jaya-mandiri" />);

    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("renders nothing for an unknown id", () => {
    const { container } = render(<WorkDetail id="does-not-exist" />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(Experiences.map((exp) => exp.id))(
    "renders %s without crashing",
    (id) => {
      const { container } = render(<WorkDetail id={id} />);

      expect(container).not.toBeEmptyDOMElement();
      expect(container.textContent).not.toMatch(/Invalid|undefined|NaN/);
    },
  );
});

describe("page headings", () => {
  it("name pages with a meaningful title while showing a shell command", () => {
    const { unmount } = render(<AboutContent />);
    const about = screen.getByRole("heading", { level: 1 });
    expect(about).toHaveAccessibleName("About");
    expect(about).toHaveTextContent("cat about.md");
    unmount();

    render(<WorkList />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Experience",
    );
  });

  it("translates the heading title", () => {
    useLanguageStore.setState({ language: "id" });
    render(<AboutContent />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Tentang",
    );
  });
});

describe("AboutContent", () => {
  it("orders the career with ongoing work first", () => {
    render(<AboutContent />);
    const career = screen.getByRole("region", { name: "Career Journey" });
    const items = within(career).getAllByRole("listitem");

    expect(items[0]).toHaveTextContent("Freelance Software Engineer");
    expect(items[0]).toHaveTextContent("→ present");
    expect(items[items.length - 1]).toHaveTextContent("IT Support Intern");
  });

  it("has every section a visitor expects", () => {
    render(<AboutContent />);

    for (const name of [
      "Career Journey",
      "Education",
      "Organizations",
      "Certificates",
    ]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
  });

  it("never renders a dead '#' link and opens external links safely", () => {
    render(<AboutContent />);

    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("href")).not.toBe("#");
      if (link.getAttribute("target") === "_blank") {
        expect(link.getAttribute("rel")).toContain("noopener");
      }
    }
  });

  it("only links to internal pages that exist", () => {
    render(<AboutContent />);
    const pages = new Set(Object.values(ROUTES));

    for (const link of screen.getAllByRole("link")) {
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("/")) expect(pages.has(href)).toBe(true);
    }
  });

  it("is available in Indonesian", () => {
    useLanguageStore.setState({ language: "id" });
    render(<AboutContent />);

    expect(
      screen.getByRole("region", { name: "Perjalanan Karier" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Pendidikan" }),
    ).toBeInTheDocument();
  });
});

describe("ErrorView", () => {
  it("explains a missing page and links home", () => {
    render(<ErrorView kind="notFound" />);

    expect(screen.getByText("404: command not found")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "[back to home]" }),
    ).toHaveAttribute("href", "/");
    expect(
      screen.queryByRole("button", { name: "[retry]" }),
    ).not.toBeInTheDocument();
  });

  it("announces a runtime error and lets the user retry", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<ErrorView kind="error" onRetry={onRetry} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "error: something went wrong",
    );
    await user.click(screen.getByRole("button", { name: "[retry]" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("is translated", () => {
    useLanguageStore.setState({ language: "id" });
    render(<ErrorView kind="notFound" />);

    expect(
      screen.getByText("404: perintah tidak ditemukan"),
    ).toBeInTheDocument();
  });
});
