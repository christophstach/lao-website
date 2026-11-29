import { createSignal, For, Show } from "solid-js";
import { Title } from "@solidjs/meta";
import { Effect, Exit } from "effect";
import { SectionHead } from "../components/SectionHead";
import { fullName, profile } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import { sendContact, validateField } from "../services/contact";
import type { ContactError, ContactField, ContactResult, Topic } from "../services/contact";
import "./Pages.css";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; result: ContactResult }
  | { kind: "failed"; error: ContactError["_tag"] };

const topics: ReadonlyArray<Topic> = ["booking", "commission", "collaboration", "press", "other"];

export default function Contact() {
  const { t } = usePreferences();
  const [invalid, setInvalid] = createSignal<ReadonlyArray<ContactField>>([]);
  const [status, setStatus] = createSignal<Status>({ kind: "idle" });

  const isInvalid = (field: ContactField) => invalid().includes(field);

  const revalidate = (field: ContactField, value: string) => {
    if (!isInvalid(field)) return;
    if (validateField(field, value)) setInvalid((list) => list.filter((f) => f !== field));
  };

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "");
    const topic = value("topic") as Topic;

    setStatus({ kind: "sending" });
    const exit = await Effect.runPromiseExit(
      sendContact(
        { name: value("name"), email: value("email"), topic, message: value("message") },
        t().contact.topics[topic] ?? t().contact.title,
      ),
    );

    if (Exit.isSuccess(exit)) {
      setInvalid([]);
      setStatus({ kind: "done", result: exit.value });
      if (exit.value === "sent") form.reset();
      return;
    }

    const failure = exit.cause.reasons.find((r) => r._tag === "Fail");
    const error = failure?._tag === "Fail" ? (failure.error as ContactError) : undefined;
    if (error?._tag === "ValidationError") {
      setInvalid(error.fields);
      setStatus({ kind: "idle" });
      const first = error.fields[0];
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus({ kind: "failed", error: error?._tag ?? "NetworkError" });
  };

  const errorMessage = (tag: ContactError["_tag"]) =>
    tag === "TimeoutError" ? t().contact.errors.timeout : t().contact.errors.network;

  return (
    <div class="page">
      <Title>{`${t().contact.title} — ${fullName}`}</Title>
      <section class="container page-hero">
        <SectionHead as="h1" index="04" label={fullName} title={t().contact.title} />
        <p class="t-lead" ref={reveal(100)}>
          {t().contact.lead}
        </p>
      </section>

      <section class="container section section--tight contact-layout">
        <form class="form" novalidate onSubmit={submit} ref={reveal()}>
          <div class="form__row">
            <div class={["field", { "is-invalid": isInvalid("name") }]}>
              <label class="field__label" for="name">
                {t().contact.name}
              </label>
              <input
                class="field__control"
                id="name"
                name="name"
                autocomplete="name"
                required
                aria-invalid={isInvalid("name") ? "true" : undefined}
                aria-describedby={isInvalid("name") ? "name-error" : undefined}
                onInput={(e) => revalidate("name", e.currentTarget.value)}
              />
              <Show when={isInvalid("name")}>
                <span class="field__error" id="name-error">
                  {t().contact.errors.name}
                </span>
              </Show>
            </div>
            <div class={["field", { "is-invalid": isInvalid("email") }]}>
              <label class="field__label" for="email">
                {t().contact.email}
              </label>
              <input
                class="field__control"
                id="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                aria-invalid={isInvalid("email") ? "true" : undefined}
                aria-describedby={isInvalid("email") ? "email-error" : undefined}
                onInput={(e) => revalidate("email", e.currentTarget.value)}
              />
              <Show when={isInvalid("email")}>
                <span class="field__error" id="email-error">
                  {t().contact.errors.email}
                </span>
              </Show>
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="topic">
              {t().contact.topic}
            </label>
            <select class="field__control" id="topic" name="topic">
              <For each={topics}>
                {(topic) => <option value={topic}>{t().contact.topics[topic]}</option>}
              </For>
            </select>
          </div>

          <div class={["field", { "is-invalid": isInvalid("message") }]}>
            <label class="field__label" for="message">
              {t().contact.message}
            </label>
            <textarea
              class="field__control"
              id="message"
              name="message"
              rows="6"
              required
              aria-invalid={isInvalid("message") ? "true" : undefined}
              aria-describedby={isInvalid("message") ? "message-error" : undefined}
              onInput={(e) => revalidate("message", e.currentTarget.value)}
            />
            <Show when={isInvalid("message")}>
              <span class="field__error" id="message-error">
                {t().contact.errors.message}
              </span>
            </Show>
          </div>

          <div>
            <button class="button" type="submit" disabled={status().kind === "sending"}>
              {status().kind === "sending" ? t().contact.sending : t().contact.send}
            </button>
          </div>

          <div aria-live="polite">
            <Show when={status().kind === "done"}>
              <p class="form__status form__status--success">
                {(status() as { result: ContactResult }).result === "sent"
                  ? t().contact.sent
                  : t().contact.mailto}
              </p>
            </Show>
            <Show when={status().kind === "failed"}>
              <p class="form__status form__status--error">
                {errorMessage((status() as { error: ContactError["_tag"] }).error)}
              </p>
            </Show>
          </div>
        </form>

        <aside class="contact-aside">
          <div class="stack" ref={reveal(100)}>
            <span class="t-micro">{t().contact.direct}</span>
            <a class="contact-aside__big link-underline" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
          <div class="stack" ref={reveal(200)}>
            <span class="t-micro">{t().contact.follow}</span>
            <a
              class="contact-aside__big link-underline"
              href={`https://instagram.com/${profile.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{profile.instagram}
            </a>
          </div>
          <div class="stack" ref={reveal(300)}>
            <span class="t-micro">{t().about.gallery}</span>
            <span>
              {profile.gallery.name}, {profile.gallery.city}
            </span>
          </div>
        </aside>
      </section>
    </div>
  );
}
