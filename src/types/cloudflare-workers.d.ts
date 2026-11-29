/**
 * The slice of the Cloudflare Workers runtime the server code uses. Declared here instead of
 * loading @cloudflare/workers-types, whose globals clash with the DOM types of the app.
 * Query results are `unknown` on purpose: callers decode them with Effect Schema.
 */
declare module 'cloudflare:workers' {
  export type D1Value = string | number | null;

  export interface D1PreparedStatement {
    bind(...values: ReadonlyArray<D1Value>): D1PreparedStatement;
    first(): Promise<unknown>;
    run(): Promise<unknown>;
  }

  export interface D1Database {
    prepare(query: string): D1PreparedStatement;
  }

  /** Bindings from alchemy.run.ts (`env: { DB: Inquiries }`). */
  export const env: { readonly DB?: D1Database };
}
