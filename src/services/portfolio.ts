import { Context, Effect, Layer } from 'effect';

import { GALLERY_ARCHIVE, PORTFOLIO_WORKS, UI_COPY, type UiCopy } from '../domain/content';
import { PortfolioItemNotFoundError } from '../domain/errors';
import type { Discipline, ExhibitionItem, Locale, WorkItem } from '../domain/schemas';

export interface PortfolioServiceApi {
  readonly listWorks: (discipline: Discipline) => Effect.Effect<readonly WorkItem[]>;
  readonly getWorkById: (id: string) => Effect.Effect<WorkItem, PortfolioItemNotFoundError>;
  readonly listExhibitions: () => Effect.Effect<readonly ExhibitionItem[]>;
  readonly getCopy: (locale: Locale) => Effect.Effect<UiCopy>;
}

export class PortfolioService extends Context.Tag('lao/PortfolioService')<
  PortfolioService,
  PortfolioServiceApi
>() {}

export const PortfolioLive = Layer.succeed(PortfolioService, {
  listWorks: (discipline) =>
    Effect.sync(() =>
      discipline === 'all'
        ? PORTFOLIO_WORKS
        : PORTFOLIO_WORKS.filter((work) => work.discipline === discipline),
    ),

  getWorkById: (id) =>
    Effect.gen(function* () {
      const found = PORTFOLIO_WORKS.find((work) => work.id === id);
      if (!found) {
        return yield* Effect.fail(new PortfolioItemNotFoundError({ id }));
      }
      return found;
    }),

  listExhibitions: () => Effect.succeed(GALLERY_ARCHIVE),

  getCopy: (locale) => Effect.succeed(UI_COPY[locale]),
});
