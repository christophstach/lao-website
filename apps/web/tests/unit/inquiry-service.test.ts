import { Effect, Exit } from 'effect';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InquiryLive, InquiryService, isFieldValid } from '../../src/services/inquiry-client';

/** The server function, replaced per test: the service only sees its (untrusted) answer. */
const submitInquiry = vi.hoisted(() => vi.fn<(input: unknown) => Promise<unknown>>());
vi.mock('../../src/server/submit-inquiry', () => ({ submitInquiry }));

const form = {
  name: 'Ana',
  email: 'ana@example.com',
  category: 'press',
  message: 'Una consulta de prensa.',
  website: '',
};

const receipt = {
  referenceId: 'LAO-0123456789',
  receivedAt: '2026-11-29T10:00:00.000Z',
  category: 'press',
};

const submit = (input: typeof form) =>
  Effect.runPromiseExit(
    InquiryService.use((service) => service.submit(input)).pipe(Effect.provide(InquiryLive)),
  );

/** The typed failure of an exit, if any. */
const failureOf = <A, E>(exit: Exit.Exit<A, E>) =>
  Exit.isFailure(exit) ? exit.cause.reasons.find((reason) => reason._tag === 'Fail') : undefined;

beforeEach(() => {
  submitInquiry.mockReset();
});

describe('InquiryService.submit', () => {
  it('flags every invalid field at once and sends nothing', async () => {
    const exit = await submit({ ...form, name: ' A ', email: 'nope', message: 'short' });

    const failure = failureOf(exit);
    expect(failure?._tag === 'Fail' && failure.error).toMatchObject({
      _tag: 'InquiryValidationError',
      fields: ['name', 'email', 'message'],
    });
    expect(submitInquiry).not.toHaveBeenCalled();
  });

  it('sends trimmed values and decodes the receipt', async () => {
    submitInquiry.mockResolvedValue({ ok: true, receipt });
    const exit = await submit({ ...form, name: '  Ana  ' });

    expect(submitInquiry).toHaveBeenCalledWith({ ...form, name: 'Ana' });
    expect(Exit.isSuccess(exit) && exit.value.referenceId).toBe(receipt.referenceId);
  });

  it('passes on the server failure code', async () => {
    submitInquiry.mockResolvedValue({ ok: false, error: 'rate_limited' });
    const failure = failureOf(await submit(form));
    expect(failure?._tag === 'Fail' && failure.error).toMatchObject({
      _tag: 'InquiryRejectedError',
      reason: 'rate_limited',
    });
  });

  it('treats an answer that does not match the schema as malformed', async () => {
    submitInquiry.mockResolvedValue({ ok: true, receipt: { referenceId: 42 } });
    const failure = failureOf(await submit(form));
    expect(failure?._tag === 'Fail' && failure.error).toMatchObject({
      _tag: 'InquiryRejectedError',
      reason: 'malformed',
    });
  });

  it('retries network failures, then succeeds', async () => {
    submitInquiry
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue({ ok: true, receipt });
    const exit = await submit(form);

    expect(Exit.isSuccess(exit)).toBe(true);
    expect(submitInquiry).toHaveBeenCalledTimes(2);
  });

  it('does not retry a server rejection', async () => {
    submitInquiry.mockResolvedValue({ ok: false, error: 'invalid' });
    await submit(form);
    expect(submitInquiry).toHaveBeenCalledTimes(1);
  });
});

describe('isFieldValid', () => {
  it('checks the trimmed value', () => {
    expect(isFieldValid('name', '  Ana ')).toBe(true);
    expect(isFieldValid('name', ' A ')).toBe(false);
    expect(isFieldValid('email', ' ana@example.com ')).toBe(true);
  });
});
