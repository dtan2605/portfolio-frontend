"use client";

import { useId, useState } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { track } from "@/lib/traffic/client";
import { ArrowRight } from "./Icons";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

type FieldErrors = { name?: string; email?: string; message?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm({ locale, dict }: Props) {
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [values, setValues] = useState({ name: "", email: "", company: "", message: "", website: "" });

  const set = (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (values.name.trim().length < 2) next.name = dict.contact.required;
    if (!EMAIL.test(values.email.trim())) next.email = dict.contact.invalidEmail;
    if (values.message.trim().length < 20) next.message = dict.contact.tooShort;
    return next;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus("idle");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          company: values.company.trim(),
          message: values.message.trim(),
          website: values.website,
          locale,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("success");
      track("contact_submit");
      setValues({ name: "", email: "", company: "", message: "", website: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <form className="form contact__form" onSubmit={onSubmit} noValidate>
      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor={`${uid}-name`}>
            {dict.contact.name}
          </label>
          <input
            id={`${uid}-name`}
            name="name"
            className="field__input"
            value={values.name}
            onChange={set("name")}
            autoComplete="name"
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
          />
          {errors.name && (
            <p className="field__error" id={`${uid}-name-error`}>
              {errors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={`${uid}-email`}>
            {dict.contact.email}
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            className="field__input"
            value={values.email}
            onChange={set("email")}
            autoComplete="email"
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
          />
          {errors.email && (
            <p className="field__error" id={`${uid}-email-error`}>
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor={`${uid}-company`}>
          {dict.contact.company} <span>({dict.contact.optional})</span>
        </label>
        <input
          id={`${uid}-company`}
          name="company"
          className="field__input"
          value={values.company}
          onChange={set("company")}
          autoComplete="organization"
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor={`${uid}-message`}>
          {dict.contact.message}
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          className="field__textarea"
          value={values.message}
          onChange={set("message")}
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={errors.message ? `${uid}-message-error` : undefined}
        />
        {errors.message && (
          <p className="field__error" id={`${uid}-message-error`}>
            {errors.message}
          </p>
        )}
      </div>

      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={set("website")}
        />
      </div>

      <div className="form__foot">
        <button type="submit" className="button" disabled={status === "sending"}>
          {status === "sending" ? dict.contact.sending : dict.contact.submit}
          {status !== "sending" && <ArrowRight />}
        </button>
        <p className="form__note">{dict.contact.note}</p>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <p className="form__status form__status--ok">{dict.contact.success}</p>
        )}
        {status === "error" && (
          <p className="form__status form__status--error" role="alert">
            {dict.contact.error}
          </p>
        )}
      </div>
    </form>
  );
}
