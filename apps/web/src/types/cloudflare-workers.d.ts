/**
 * The slice of the Cloudflare Workers runtime the server code uses. Declared here instead of
 * loading @cloudflare/workers-types, whose globals clash with the DOM types of the app.
 */
declare module 'cloudflare:workers' {
  import type { EmailMessage } from 'cloudflare:email';

  /** `send_email` binding (Email Routing): delivers a raw MIME message to a verified address. */
  export interface SendEmail {
    send(message: EmailMessage): Promise<unknown>;
  }

  /** Rate Limiting binding: `success` is false once the key is over its limit. */
  export interface RateLimit {
    limit(options: { readonly key: string }): Promise<{ readonly success: boolean }>;
  }

  /** Bindings from infra/alchemy.run.ts (`env: { APP_STAGE, INQUIRY_EMAIL, … }`). */
  export const env: {
    readonly APP_STAGE?: string;
    readonly INQUIRY_EMAIL?: SendEmail;
    readonly INQUIRY_RATE_LIMIT?: RateLimit;
    readonly INQUIRY_FROM?: string;
    readonly INQUIRY_TO?: string;
  };
}

declare module 'cloudflare:email' {
  export class EmailMessage {
    constructor(from: string, to: string, raw: string);
    readonly from: string;
    readonly to: string;
  }
}
