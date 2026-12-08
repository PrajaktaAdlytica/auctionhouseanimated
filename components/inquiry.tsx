"use client";

import Link from "next/link";
import {HouseIcon} from "@/components/house-icon";
import {useState, useSyncExternalStore, type FormEvent} from "react";
import {getTopic, topics, validate, type Errors, type Inquiry} from "@/lib/validation";

const subscribe = () => () => {};
const hydrated = () => true;
const server = () => false;

export function InquiryForm({
  copy: c,
  initialTopic,
  enabled,
}: {
  copy: string[];
  initialTopic?: string;
  enabled: boolean;
}) {
  const ready = useSyncExternalStore(subscribe, hydrated, server);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [characters, setCharacters] = useState(0);
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const value = (key: string) => String(values.get(key) ?? "").trim();
    const data: Inquiry = {
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      topic: value("topic"),
      message: value("message"),
      hp: value("hp"),
    };
    const issues = validate(data);
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      setStatus("Prosimy poprawić zaznaczone pola.");
      (form.elements.namedItem(first) as HTMLElement)?.focus();
      return;
    }
    if (!enabled) {
      setStatus("Dane są poprawne. W podglądzie wysyłka wiadomości jest wyłączona.");
      return;
    }
    setPending(true);
    setStatus("Wysyłanie…");
    try {
      const result = await fetch("/api/contact", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data),
      });
      if (result.status === 429) {
        setStatus("Zbyt wiele prób. Prosimy spróbować ponownie za kilka minut.");
        return;
      }
      if (!result.ok || !(await result.json()).ok) throw new Error("Delivery failed");
      form.reset();
      setCharacters(0);
      setStatus("Dziękujemy za wiadomość. Skontaktujemy się z Państwem.");
    } catch {
      setStatus("Nie udało się wysłać wiadomości. Prosimy spróbować ponownie.");
    } finally {
      setPending(false);
    }
  }
  function attributes(key: keyof Inquiry) {
    return {
      id: key,
      name: key,
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? key + "-error" : undefined,
    };
  }
  function error(key: keyof Inquiry) {
    return (
      errors[key] && (
        <span className="error" id={key + "-error"}>
          {errors[key]}
        </span>
      )
    );
  }
  return (
    <form
      className="inquiry"
      onChange={(event) => {
        const key = event.target.getAttribute("name") as keyof Inquiry;
        if (status && !pending) setStatus("");
        if (errors[key])
          setErrors((previous) => {
            const next = {...previous};
            delete next[key];
            return next;
          });
      }}
      noValidate
      onSubmit={submit}
      method="post"
      action="/api/contact"
    >
      <h2>
        <HouseIcon name="mail" />
        {c[4]}
      </h2>
      <p>{c[5]}</p>
      <noscript>
        <style>{".inquiry .fields,.inquiry button,.inquiry .preview-note{display:none}"}</style>
        <p>Do obsługi formularza potrzebny jest JavaScript. Włącz go w przeglądarce i odśwież stronę.</p>
      </noscript>
      <div className="fields">
        <div>
          <label htmlFor="name">{c[6]}</label>
          <input {...attributes("name")} placeholder={c[7]} autoComplete="name" maxLength={120} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="email">{c[8]}</label>
          <input
            {...attributes("email")}
            placeholder={c[9]}
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
          {error("email")}
        </div>
        <div>
          <label htmlFor="phone">{c[10]}</label>
          <input {...attributes("phone")} placeholder={c[11]} type="tel" autoComplete="tel" maxLength={40} />
          {error("phone")}
        </div>
        <div>
          <label htmlFor="topic">{c[12]}</label>
          <select {...attributes("topic")} required defaultValue={getTopic(initialTopic ?? "")}>
            <option value="">{c[13].replace("▾", "").trim()}</option>
            {Object.entries(topics).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {error("topic")}
        </div>
        <div>
          <label htmlFor="message">{c[14]}</label>
          <textarea
            {...attributes("message")}
            onChange={(e) => setCharacters(e.currentTarget.value.length)}
            placeholder={c[15]}
            minLength={10}
            maxLength={3000}
            rows={4}
            required
          />
          <span className="letter-count" aria-hidden="true">
            {characters} / 3000
          </span>
          {error("message")}
        </div>
      </div>
      <input hidden name="hp" tabIndex={-1} autoComplete="off" aria-label="Pozostaw puste" />
      <p className="caption">
        Informacje o przetwarzaniu danych: <Link href="/polityka-prywatnosci">Polityka prywatności</Link>.
      </p>
      {!enabled && (
        <p className="preview-note">
          Podgląd formularza. Możesz sprawdzić poprawność danych. Wysyłka jest wyłączona.
        </p>
      )}
      <button className="action solid" type="submit" disabled={!ready || pending}>
        <HouseIcon name={enabled ? "mail" : "check"} />
        {pending ? "Wysyłanie…" : enabled ? "Wyślij wiadomość" : "Sprawdź formularz"}
        <span className="arrow" aria-hidden="true" />
      </button>
      <p aria-live="polite" role="status">
        {status}
      </p>
    </form>
  );
}
