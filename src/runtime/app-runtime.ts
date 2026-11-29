import { Layer, ManagedRuntime } from 'effect';

import { InquiryLive } from '../services/inquiry';
import { PortfolioLive } from '../services/portfolio';
import { PreferencesLive } from '../services/preferences';

export const AppLive = Layer.mergeAll(PortfolioLive, PreferencesLive, InquiryLive);

export const appRuntime = ManagedRuntime.make(AppLive);
