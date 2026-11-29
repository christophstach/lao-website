import { Data, Effect, Schedule, Schema } from "effect";
import { profile } from "../content";

/* ---------- Schema ------------------------------------------------------- */

export const Topic = Schema.Literals(["booking", "commission", "collaboration", "press", "other"]);
export type Topic = typeof Topic.Type;

const Trimmed = Schema.String.check(Schema.isTrimmed());

export const fieldSchemas = {
  name: Trimmed.check(Schema.isMinLength(2), Schema.isMaxLength(120)),
  email: Trimmed.check(Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)),
  topic: Topic,
  message: Trimmed.check(Schema.isMinLength(10), Schema.isMaxLength(5000)),
} as const;

export const ContactMessage = Schema.Struct(fieldSchemas);
export type ContactMessage = typeof ContactMessage.Type;

export type ContactField = "name" | "email" | "message";

/* ---------- Errors ------------------------------------------------------- */

export class ValidationError extends Data.TaggedError("ValidationError")<{
  readonly fields: ReadonlyArray<ContactField>;
}> {}

export class NetworkError extends Data.TaggedError("NetworkError")<{
  readonly cause: unknown;
}> {}

export class ServerError extends Data.TaggedError("ServerError")<{
  readonly status: number;
}> {}

export class TimeoutError extends Data.TaggedError("TimeoutError")<{}> {}

export type ContactError = ValidationError | NetworkError | ServerError | TimeoutError;

/* ---------- Program ------------------------------------------------------ */

export type ContactInput = {
  readonly name: string;
  readonly email: string;
  readonly topic: string;
  readonly message: string;
};

const textFields: ReadonlyArray<ContactField> = ["name", "email", "message"];

/** Field-by-field validation, so every invalid field is reported at once. */
export const validate = (input: ContactInput) =>
  Effect.gen(function* () {
    const normalized = {
      name: input.name.trim(),
      email: input.email.trim(),
      topic: input.topic,
      message: input.message.trim(),
    };
    const invalid = textFields.filter(
      (field) => !Schema.is(fieldSchemas[field])(normalized[field]),
    );
    if (invalid.length > 0) return yield* new ValidationError({ fields: invalid });
    return yield* Schema.decodeUnknownEffect(ContactMessage)(normalized).pipe(
      Effect.mapError(() => new ValidationError({ fields: [] })),
    );
  });

export const validateField = (field: ContactField, value: string) =>
  Schema.is(fieldSchemas[field])(value.trim());

const post = (endpoint: string, message: ContactMessage) =>
  Effect.tryPromise({
    try: (signal) =>
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(message),
        signal,
      }),
    catch: (cause) => new NetworkError({ cause }),
  }).pipe(
    Effect.flatMap((response) =>
      response.ok ? Effect.void : Effect.fail(new ServerError({ status: response.status })),
    ),
  );

const mailtoHref = (message: ContactMessage, subject: string) => {
  const params = new URLSearchParams({
    subject: `${subject} — ${message.name}`,
    body: `${message.message}\n\n— ${message.name} <${message.email}>`,
  });
  return `mailto:${profile.email}?${params.toString().replaceAll("+", "%20")}`;
};

export type ContactResult = "sent" | "mailto";

/**
 * Validate and deliver a contact message.
 * - With `VITE_CONTACT_ENDPOINT` configured: POST JSON with a timeout and
 *   exponential-backoff retries on transient network failures.
 * - Without it: hand off to the visitor's mail client via `mailto:`.
 */
export const sendContact = (input: ContactInput, subjectLabel: string) =>
  Effect.gen(function* () {
    const message = yield* validate(input);
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;

    if (!endpoint) {
      yield* Effect.sync(() => window.location.assign(mailtoHref(message, subjectLabel)));
      return "mailto" as ContactResult;
    }

    yield* post(endpoint, message).pipe(
      Effect.retry({
        schedule: Schedule.exponential("400 millis"),
        times: 2,
        while: (error) => error._tag === "NetworkError",
      }),
      Effect.timeoutOrElse({
        duration: "12 seconds",
        orElse: () => Effect.fail(new TimeoutError()),
      }),
    );
    return "sent" as ContactResult;
  });
