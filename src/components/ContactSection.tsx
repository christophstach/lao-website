import { Exit } from 'effect';
import { createMemo, createSignal, For, Show } from 'solid-js';

import { CONTACT } from '../domain/content';
import type { InquiryError } from '../domain/errors';
import type { InquiryCategory, InquiryField, InquiryReceipt } from '../domain/schemas';
import { appRuntime } from '../runtime/app-runtime';
import type { PortfolioStore } from '../runtime/state';
import { InquiryService, isFieldValid } from '../services/inquiry';

interface ContactSectionProps {
  readonly store: PortfolioStore;
}

type Status =
  | { readonly kind: 'idle' }
  | { readonly kind: 'sending' }
  | { readonly kind: 'sent'; readonly receipt: InquiryReceipt }
  | {
      readonly kind: 'failed';
      readonly error: Exclude<InquiryError['_tag'], 'InquiryValidationError'>;
      readonly status?: number;
    };

const CATEGORIES: ReadonlyArray<InquiryCategory> = [
  'performance',
  'commission',
  'gallery',
  'press',
];

export function ContactSection(props: ContactSectionProps) {
  const [invalid, setInvalid] = createSignal<ReadonlyArray<InquiryField>>([]);
  const [status, setStatus] = createSignal<Status>({ kind: 'idle' });

  const t = () => props.store.copy().sections.contact;
  const isInvalid = (field: InquiryField) => invalid().includes(field);

  /** Clear a field's error as soon as the visitor fixes it. */
  const revalidate = (field: InquiryField, value: string) => {
    if (isInvalid(field) && isFieldValid(field, value)) {
      setInvalid((fields) => fields.filter((f) => f !== field));
    }
  };

  const handleSubmit = async (event: SubmitEvent & { readonly currentTarget: HTMLFormElement }) => {
    event.preventDefault();
    if (status().kind === 'sending') return;
    const form = event.currentTarget;
    const data = new FormData(form);
    /** FormData entries can be files; every field here is text. */
    const text = (key: string) => {
      const value = data.get(key);
      return typeof value === 'string' ? value : '';
    };

    setStatus({ kind: 'sending' });
    const exit = await appRuntime.runPromiseExit(
      InquiryService.use((service) =>
        service.submit({
          name: text('name'),
          email: text('email'),
          category: text('category'),
          message: text('message'),
          website: text('website'),
        }),
      ),
    );

    if (Exit.isSuccess(exit)) {
      setInvalid([]);
      setStatus({ kind: 'sent', receipt: exit.value });
      form.reset();
      return;
    }

    const failure = exit.cause.reasons.find((reason) => reason._tag === 'Fail');
    const error = failure?._tag === 'Fail' ? failure.error : undefined;
    if (error?._tag === 'InquiryValidationError') {
      setInvalid(error.fields);
      setStatus({ kind: 'idle' });
      const first = error.fields[0];
      const field = first === undefined ? null : form.elements.namedItem(first);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    setStatus({
      kind: 'failed',
      error: error?._tag ?? 'InquiryNetworkError',
      ...(error?._tag === 'InquiryRejectedError' ? { status: error.status } : {}),
    });
  };

  /** Narrowed views of the status, so the template needs no casts. */
  const sent = createMemo(() => {
    const current = status();
    return current.kind === 'sent' ? current : undefined;
  });
  const failed = createMemo(() => {
    const current = status();
    return current.kind === 'failed' ? current : undefined;
  });

  const failureMessage = (failure: Extract<Status, { kind: 'failed' }>) => {
    const errors = t().errors;
    if (failure.error === 'InquiryTimeoutError') return errors.timeout;
    if (failure.error === 'InquiryNetworkError') return errors.network;
    return failure.status === 429 ? errors.rateLimited : errors.rejected;
  };

  return (
    <section id="contact" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{t().index}</span>
            <h2 class="section__title">{t().title}</h2>
          </div>
        </div>

        <div class="contact-grid">
          <div>
            <p class="hero__subtitle">{t().intro}</p>
            <dl class="contact-direct">
              <dt class="field__label">{t().directLabel}</dt>
              <dd>
                <a class="directional-link" href={`mailto:${CONTACT.email}`}>
                  {CONTACT.email}
                </a>
              </dd>
              <dt class="field__label">Instagram</dt>
              <dd>
                <a
                  class="directional-link"
                  href={`https://instagram.com/${CONTACT.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @{CONTACT.instagram}
                </a>
              </dd>
            </dl>
          </div>

          <form class="form-stack" onSubmit={(e) => void handleSubmit(e)} novalidate>
            <div class={['field', { 'is-invalid': isInvalid('name') }]}>
              <label class="field__label" for="inquiry-name">
                {t().nameLabel}
              </label>
              <input
                id="inquiry-name"
                class="field__input"
                name="name"
                type="text"
                autocomplete="name"
                maxlength="120"
                required
                aria-invalid={isInvalid('name') ? 'true' : undefined}
                aria-describedby={isInvalid('name') ? 'inquiry-name-error' : undefined}
                onInput={(e) => revalidate('name', e.currentTarget.value)}
              />
              <Show when={isInvalid('name')}>
                <span class="field__error" id="inquiry-name-error">
                  {t().errors.name}
                </span>
              </Show>
            </div>

            <div class={['field', { 'is-invalid': isInvalid('email') }]}>
              <label class="field__label" for="inquiry-email">
                {t().emailLabel}
              </label>
              <input
                id="inquiry-email"
                class="field__input"
                name="email"
                type="email"
                autocomplete="email"
                maxlength="254"
                required
                aria-invalid={isInvalid('email') ? 'true' : undefined}
                aria-describedby={isInvalid('email') ? 'inquiry-email-error' : undefined}
                onInput={(e) => revalidate('email', e.currentTarget.value)}
              />
              <Show when={isInvalid('email')}>
                <span class="field__error" id="inquiry-email-error">
                  {t().errors.email}
                </span>
              </Show>
            </div>

            <div class="field">
              <label class="field__label" for="inquiry-category">
                {t().categoryLabel}
              </label>
              <select id="inquiry-category" class="field__select" name="category">
                <For each={CATEGORIES}>
                  {(category) => <option value={category}>{t().categories[category]}</option>}
                </For>
              </select>
            </div>

            <div class={['field', { 'is-invalid': isInvalid('message') }]}>
              <label class="field__label" for="inquiry-message">
                {t().messageLabel}
              </label>
              <textarea
                id="inquiry-message"
                class="field__textarea"
                name="message"
                rows="5"
                maxlength="5000"
                required
                aria-invalid={isInvalid('message') ? 'true' : undefined}
                aria-describedby={isInvalid('message') ? 'inquiry-message-error' : undefined}
                onInput={(e) => revalidate('message', e.currentTarget.value)}
              />
              <Show when={isInvalid('message')}>
                <span class="field__error" id="inquiry-message-error">
                  {t().errors.message}
                </span>
              </Show>
            </div>

            {/* Honeypot: hidden from people, often filled in by bots. */}
            <div class="honeypot" aria-hidden="true">
              <label for="inquiry-website">{t().honeypotLabel}</label>
              <input
                id="inquiry-website"
                name="website"
                type="text"
                tabindex="-1"
                autocomplete="off"
              />
            </div>

            <div aria-live="polite">
              <Show when={sent()}>
                {(receipt) => (
                  <div class="form-feedback form-feedback--success">
                    {t().success(receipt().receipt.referenceId)}
                  </div>
                )}
              </Show>
              <Show when={failed()}>
                {(failure) => (
                  <div class="form-feedback form-feedback--error">{failureMessage(failure())}</div>
                )}
              </Show>
            </div>

            <div>
              <button type="submit" class="btn-primary" disabled={status().kind === 'sending'}>
                {status().kind === 'sending' ? t().sendingLabel : t().submitLabel}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
