import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLanguageStore } from "@/app/store/use-language";
import { translations } from "@/config/translations";

import { ContactForm } from "./contact-form";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  useLanguageStore.setState({ language: "en" });
});

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name:"), "Ooka");
  await user.type(screen.getByLabelText("Email:"), "ooka@example.com");
  await user.type(
    screen.getByLabelText("Message:"),
    "Hello, I like your work.",
  );
}

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "[Submit]" }));

describe("ContactForm: validation", () => {
  it("shows an error for every invalid field and sends nothing", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await submit(user);

    const t = translations.en.contact.form.validation;
    expect(await screen.findByText(`error: ${t.nameMin}`)).toBeInTheDocument();
    expect(screen.getByText(`error: ${t.emailInvalid}`)).toBeInTheDocument();
    expect(screen.getByText(`error: ${t.messageMin}`)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("links each error to its field for assistive tech", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await submit(user);

    const name = screen.getByLabelText("Name:");
    await waitFor(() => expect(name).toHaveAttribute("aria-invalid", "true"));
    const describedBy = name.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy as string)).toHaveTextContent(
      translations.en.contact.form.validation.nameMin,
    );
  });

  it("rejects a malformed email and a malformed social link", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.type(screen.getByLabelText("Name:"), "Ooka");
    await user.type(screen.getByLabelText("Email:"), "not-an-email");
    await user.type(
      screen.getByLabelText("Message:"),
      "Hello, I like your work.",
    );
    await user.type(screen.getByLabelText("Social (optional):"), "nope");
    await submit(user);

    const t = translations.en.contact.form.validation;
    expect(
      await screen.findByText(`error: ${t.emailInvalid}`),
    ).toBeInTheDocument();
    expect(screen.getByText(`error: ${t.socialInvalid}`)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("treats the social field as optional", async () => {
    fetchMock.mockResolvedValue({ status: 200 });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  });

  it("uses email-friendly input attributes", () => {
    render(<ContactForm />);
    const email = screen.getByLabelText("Email:");

    expect(email).toHaveAttribute("type", "email");
    expect(email).toHaveAttribute("autocomplete", "email");
  });
});

describe("ContactForm: submitting", () => {
  it("posts the values as JSON and confirms success", async () => {
    fetchMock.mockResolvedValue({ status: 200 });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/contact");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      name: "Ooka",
      email: "ooka@example.com",
      message: "Hello, I like your work.",
      social: "",
    });

    expect(
      await screen.findByText(
        `ok: ${translations.en.contact.form.successDesc}`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Name:")).toHaveValue("");
    expect(screen.getByLabelText("Message:")).toHaveValue("");
  });

  it("keeps the user's text and reports a server error", async () => {
    fetchMock.mockResolvedValue({ status: 500 });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);

    expect(
      await screen.findByText(
        `error: ${translations.en.contact.form.errorDesc}`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Name:")).toHaveValue("Ooka");
  });

  it("reports a network failure without crashing", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);

    expect(
      await screen.findByText(
        `error: ${translations.en.contact.form.errorDesc}`,
      ),
    ).toBeInTheDocument();
  });

  it("disables the button while sending to avoid double submits", async () => {
    let finish: (value: { status: number }) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);

    const sending = await screen.findByRole("button", { name: "[Sending...]" });
    expect(sending).toBeDisabled();

    finish({ status: 200 });
    expect(
      await screen.findByRole("button", { name: "[Submit]" }),
    ).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives up after a timeout and lets the user retry", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let signal: AbortSignal | undefined;
      fetchMock.mockImplementation(
        (_url: string, init: { signal: AbortSignal }) =>
          new Promise((_resolve, reject) => {
            signal = init.signal;
            init.signal.addEventListener("abort", () =>
              reject(new DOMException("Aborted", "AbortError")),
            );
          }),
      );
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<ContactForm />);
      await fillValid(user);
      await submit(user);
      await screen.findByRole("button", { name: "[Sending...]" });

      await vi.advanceTimersByTimeAsync(15_000);

      expect(signal?.aborted).toBe(true);
      expect(
        await screen.findByText(
          `error: ${translations.en.contact.form.errorDesc}`,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "[Submit]" })).toBeEnabled();
      expect(screen.getByLabelText("Name:")).toHaveValue("Ooka");
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not abort a request that finishes in time", async () => {
    let signal: AbortSignal | undefined;
    fetchMock.mockImplementation(
      (_url: string, init: { signal: AbortSignal }) => {
        signal = init.signal;
        return Promise.resolve({ status: 200 });
      },
    );
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);

    await screen.findByText(`ok: ${translations.en.contact.form.successDesc}`);
    expect(signal?.aborted).toBe(false);
  });

  it("clears an earlier error message when retrying", async () => {
    fetchMock.mockResolvedValueOnce({ status: 500 });
    fetchMock.mockResolvedValueOnce({ status: 200 });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValid(user);
    await submit(user);
    await screen.findByText(`error: ${translations.en.contact.form.errorDesc}`);

    await submit(user);
    await screen.findByText(`ok: ${translations.en.contact.form.successDesc}`);
    expect(
      screen.queryByText(`error: ${translations.en.contact.form.errorDesc}`),
    ).not.toBeInTheDocument();
  });
});

describe("ContactForm: language", () => {
  it("renders labels and messages in Indonesian", async () => {
    useLanguageStore.setState({ language: "id" });
    const user = userEvent.setup();
    render(<ContactForm />);

    expect(screen.getByLabelText("Nama:")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "[Kirim]" }));
    expect(
      await screen.findByText(
        `error: ${translations.id.contact.form.validation.nameMin}`,
      ),
    ).toBeInTheDocument();
  });

  it("gives two form instances unique ids", () => {
    render(
      <>
        <ContactForm />
        <ContactForm />
      </>,
    );

    const ids = Array.from(document.querySelectorAll("[id]")).map(
      (el) => el.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
});
