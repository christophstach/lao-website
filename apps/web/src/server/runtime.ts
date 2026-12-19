import 'server-only';
import { ManagedRuntime } from 'effect';

import { InquiryServicesLive } from './inquiry-services';

/** The Worker's Effect runtime: its layers are built once per isolate and then reused. */
export const serverRuntime = ManagedRuntime.make(InquiryServicesLive);
