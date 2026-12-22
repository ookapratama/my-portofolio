"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { useLanguageStore } from "@/app/store/use-language";
import { translations } from "@/config/translations";

const SUBMIT_TIMEOUT_MS = 15_000;

type Status = { kind: "success" | "error"; text: string } | null;

const FIELD =
  "w-full border border-input bg-transparent px-3 py-2 text-[16px] placeholder:text-muted-foreground focus-visible:border-primary";

export function ContactForm() {
  const { language } = useLanguageStore();
  const t = translations[language].contact.form;
  const [status, setStatus] = useState<Status>(null);
  const uid = useId();

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(3, { message: t.validation.nameMin }),
        email: z.string().email(t.validation.emailInvalid),
        message: z.string().min(10, { message: t.validation.messageMin }),
        social: z
          .string()
          .url(t.validation.socialInvalid)
          .optional()
          .or(z.literal("")),
      }),
    [t],
  );

  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", message: "", social: "" },
  });

  async function onSubmit(values: Values) {
    setStatus(null);
    // A stalled request must not leave the button on "Sending..." forever.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        signal: controller.signal,
      });

      if (response.status === 200) {
        reset();
        setStatus({ kind: "success", text: t.successDesc });
        return;
      }
      setStatus({ kind: "error", text: t.errorDesc });
    } catch {
      setStatus({ kind: "error", text: t.errorDesc });
    } finally {
      clearTimeout(timer);
    }
  }

  const fields = [
    {
      name: "name" as const,
      label: t.name,
      placeholder: t.namePlaceholder,
      autoComplete: "name",
      type: "text",
    },
    {
      name: "email" as const,
      label: t.email,
      placeholder: t.emailPlaceholder,
      autoComplete: "email",
      type: "email",
    },
  ];

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-4 max-w-prose space-y-5"
    >
      {fields.map((field) => (
        <div key={field.name}>
          <label
            htmlFor={`${uid}-${field.name}`}
            className="mb-1 block text-muted-foreground"
          >
            {field.label}:
          </label>
          <input
            id={`${uid}-${field.name}`}
            type={field.type}
            autoComplete={field.autoComplete}
            placeholder={field.placeholder}
            aria-invalid={!!errors[field.name]}
            aria-describedby={
              errors[field.name] ? `${uid}-${field.name}-error` : undefined
            }
            className={FIELD}
            {...register(field.name)}
          />
          {errors[field.name] && (
            <p
              id={`${uid}-${field.name}-error`}
              className="mt-1 text-destructive"
            >
              error: {errors[field.name]?.message}
            </p>
          )}
        </div>
      ))}

      <div>
        <label
          htmlFor={`${uid}-message`}
          className="mb-1 block text-muted-foreground"
        >
          {t.message}:
        </label>
        <textarea
          id={`${uid}-message`}
          rows={6}
          placeholder={t.messagePlaceholder}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${uid}-message-error` : undefined}
          className={FIELD}
          {...register("message")}
        />
        {errors.message && (
          <p id={`${uid}-message-error`} className="mt-1 text-destructive">
            error: {errors.message.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor={`${uid}-social`}
          className="mb-1 block text-muted-foreground"
        >
          {t.social}:
        </label>
        <input
          id={`${uid}-social`}
          type="url"
          autoComplete="url"
          placeholder={t.socialPlaceholder}
          aria-invalid={!!errors.social}
          aria-describedby={errors.social ? `${uid}-social-error` : undefined}
          className={FIELD}
          {...register("social")}
        />
        {errors.social && (
          <p id={`${uid}-social-error`} className="mt-1 text-destructive">
            error: {errors.social.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="border border-primary px-4 py-2 text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-60"
      >
        [{isSubmitting ? t.submitting : t.submit}]
      </button>

      <div role="status" aria-live="polite">
        {status && (
          <p
            className={
              status.kind === "error" ? "font-bold text-destructive" : ""
            }
          >
            {status.kind === "error" ? "error: " : "ok: "}
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
