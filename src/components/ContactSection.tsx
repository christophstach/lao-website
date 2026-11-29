import { Effect } from 'effect';
import { Show, createSignal } from 'solid-js';

import type { InquiryInput, InquiryReceipt } from '../domain/schemas';
import { appRuntime } from '../runtime/app-runtime';
import type { PortfolioStore } from '../runtime/state';
import { InquiryService } from '../services/inquiry';

interface ContactSectionProps {
  readonly store: PortfolioStore;
}

export function ContactSection(props: ContactSectionProps) {
  const [name, setName] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [category, setCategory] = createSignal<InquiryInput['category']>('performance');
  const [message, setMessage] = createSignal('');
  const [error, setError] = createSignal<string | null>(null);
  const [receipt, setReceipt] = createSignal<InquiryReceipt | null>(null);

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    setError(null);
    setReceipt(null);

    const program = Effect.flatMap(InquiryService, (service) =>
      service.submit({
        name: name(),
        email: email(),
        category: category(),
        message: message(),
      }),
    );

    const exit = await appRuntime.runPromiseExit(program);
    if (exit._tag === 'Success') {
      setReceipt(exit.value);
      setName('');
      setEmail('');
      setMessage('');
    } else {
      setError(
        props.store.locale() === 'en'
          ? 'Please enter your name, a valid email, and a message (at least 10 characters).'
          : 'Por favor, introduce tu nombre, un correo válido y un mensaje (mínimo 10 caracteres).',
      );
    }
  };

  return (
    <section id="contact" class="section">
      <div class="container">
        <div class="section__header">
          <div>
            <span class="section__index">{props.store.copy().sections.contact.index}</span>
            <h2 class="section__title">{props.store.copy().sections.contact.title}</h2>
          </div>
        </div>

        <div class="contact-grid">
          <div>
            <p class="hero__subtitle">{props.store.copy().sections.contact.intro}</p>
            <p class="work-card__desc" style={{ 'margin-top': 'var(--space-6)' }}>
              {props.store.copy().sections.contact.note}
            </p>
          </div>

          <form class="form-stack" onSubmit={(e) => void handleSubmit(e)} novalidate>
            <label class="field">
              <span class="field__label">{props.store.copy().sections.contact.nameLabel}</span>
              <input
                class="field__input"
                type="text"
                value={name()}
                onInput={(e) => setName(e.currentTarget.value)}
                required
              />
            </label>

            <label class="field">
              <span class="field__label">{props.store.copy().sections.contact.emailLabel}</span>
              <input
                class="field__input"
                type="email"
                value={email()}
                onInput={(e) => setEmail(e.currentTarget.value)}
                required
              />
            </label>

            <label class="field">
              <span class="field__label">{props.store.copy().sections.contact.categoryLabel}</span>
              <select
                class="field__select"
                value={category()}
                onChange={(e) => setCategory(e.currentTarget.value as InquiryInput['category'])}
              >
                <option value="performance">
                  {props.store.copy().sections.contact.categories.performance}
                </option>
                <option value="commission">
                  {props.store.copy().sections.contact.categories.commission}
                </option>
                <option value="gallery">
                  {props.store.copy().sections.contact.categories.gallery}
                </option>
                <option value="press">
                  {props.store.copy().sections.contact.categories.press}
                </option>
              </select>
            </label>

            <label class="field">
              <span class="field__label">{props.store.copy().sections.contact.messageLabel}</span>
              <textarea
                class="field__textarea"
                rows={4}
                value={message()}
                onInput={(e) => setMessage(e.currentTarget.value)}
                required
              />
            </label>

            <Show when={error()}>
              {(msg) => <div class="form-feedback form-feedback--error">{msg()}</div>}
            </Show>

            <Show when={receipt()}>
              {(rec) => (
                <div class="form-feedback form-feedback--success">
                  {props.store.locale() === 'en'
                    ? `Inquiry validated and recorded (${rec().referenceId}).`
                    : `Consulta validada y registrada (${rec().referenceId}).`}
                </div>
              )}
            </Show>

            <div>
              <button type="submit" class="btn-primary">
                {props.store.copy().sections.contact.submitLabel}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
