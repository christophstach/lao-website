import { Layer, ManagedRuntime } from 'effect';

import { InquiryLive } from '../services/inquiry-client';
import { PreferencesLive } from '../services/preferences';

export const AppLive = Layer.mergeAll(PreferencesLive, InquiryLive);

export const appRuntime = ManagedRuntime.make(AppLive);
