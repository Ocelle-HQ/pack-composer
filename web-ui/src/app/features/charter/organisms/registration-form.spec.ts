import { TestBed } from '@angular/core/testing';

import type { RegistrationRequest } from '../state/registration.state';
import { RegistrationForm } from './registration-form';

const PATH = "Path under Charter's filesystem root";
const FILE = 'Archive (.tar.gz or .zip)';
const HINT = 'Charter takes a .tar.gz or a .zip archive';

async function setup() {
  const fixture = TestBed.createComponent(RegistrationForm);
  const asked: RegistrationRequest[] = [];
  fixture.componentInstance.register.subscribe((request) => asked.push(request));
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const labels = () => Array.from(el.querySelectorAll('label'));
  const input = (name: string) =>
    labels()
      .find((l) => l.querySelector('span')?.textContent?.trim() === name)
      ?.querySelector('input') as HTMLInputElement;
  const source = async (name: string) => {
    const label = labels().find((l) => l.textContent?.trim() === name);
    (label?.querySelector('input') as HTMLInputElement).click();
    await fixture.whenStable();
  };
  const fill = async (values: Record<string, string>) => {
    for (const [name, value] of Object.entries(values)) {
      input(name).value = value;
      input(name).dispatchEvent(new Event('input'));
      await fixture.whenStable();
    }
  };
  const pick = async (...files: File[]) => {
    Object.defineProperty(input(FILE), 'files', { configurable: true, value: files });
    input(FILE).dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const button = (text: string) =>
    Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;
  const preview = button('Preview (dry run)');
  const register = button('Register');
  const offered = () => [!preview.disabled, !register.disabled];
  const disable = async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
  };
  /** The fields that still take input. */
  const open = () =>
    Array.from(el.querySelectorAll('input')).filter((i) => !i.matches(':disabled'));
  return { el, disable, open, asked, source, fill, pick, preview, register, offered };
}

const OFFERED = [true, true];
const NOT_OFFERED = [false, false];

/** The required fields of each source, and the source Charter is sent for them. */
const COMPLETE: Record<string, { values: Record<string, string>; sent: object }> = {
  'Git repository': {
    values: { 'Pack id': 'mine', 'Repository URL': 'https://h/r.git', Ref: 'refs/tags/v1' },
    sent: { kind: 'git', packId: 'mine', url: 'https://h/r.git', ref: 'refs/tags/v1' },
  },
  'https archive': {
    values: { 'Pack id': 'mine', 'Archive URL': 'https://h/p.zip' },
    sent: { kind: 'https_archive', packId: 'mine', url: 'https://h/p.zip' },
  },
  "Charter's filesystem root": {
    values: { 'Pack id': 'mine', [PATH]: 'my-pack' },
    sent: { kind: 'filesystem', packId: 'mine', path: 'my-pack' },
  },
};

const TYPED: { source: string; typed: Record<string, string>; sent: object }[] = [
  {
    source: 'Git repository',
    typed: {
      'Pack id': ' mine ',
      'Repository URL': ' https://h/r.git ',
      Ref: ' v1 ',
      'Commit (optional)': ' abc123 ',
    },
    sent: { kind: 'git', packId: 'mine', url: 'https://h/r.git', ref: 'v1', commit: 'abc123' },
  },
  {
    source: 'https archive',
    typed: {
      'Pack id': ' mine ',
      'Archive URL': ' https://h/p.zip ',
      'SHA-256 (optional)': ' f0 ',
    },
    sent: { kind: 'https_archive', packId: 'mine', url: 'https://h/p.zip', sha256: 'f0' },
  },
  {
    source: "Charter's filesystem root",
    typed: { 'Pack id': ' mine ', [PATH]: ' my-pack ' },
    sent: { kind: 'filesystem', packId: 'mine', path: 'my-pack' },
  },
];

describe('RegistrationForm', () => {
  it.each(
    Object.entries(COMPLETE).flatMap(([source, { values }]) =>
      Object.keys(values).map((field) => ({ source, field })),
    ),
  )('offers nothing for $source once $field is blank', async ({ source, field }) => {
    const { values, sent } = COMPLETE[source];
    const form = await setup();
    await form.source(source);
    await form.fill(values);
    expect(form.offered()).toEqual(OFFERED);
    form.register.click();
    expect(form.asked).toStrictEqual([{ via: 'source', source: sent, dryRun: false }]);

    for (const blank of ['', '   ']) {
      await form.fill({ [field]: blank });
      expect(form.offered()).toEqual(NOT_OFFERED);
      await form.fill({ [field]: values[field] });
      expect(form.offered()).toEqual(OFFERED);
    }
  });

  it.each(['', '   '])('offers nothing for an upload whose pack id is "%s"', async (blank) => {
    const form = await setup();
    const file = new File(['x'], 'p.tgz');
    await form.fill({ 'Pack id': 'mine' });
    await form.pick(file);
    expect(form.offered()).toEqual(OFFERED);
    form.register.click();
    expect(form.asked).toStrictEqual([
      {
        via: 'archive',
        packId: 'mine',
        archive: file,
        contentType: 'application/gzip',
        fileName: 'p.tgz',
        dryRun: false,
      },
    ]);

    await form.fill({ 'Pack id': blank });
    expect(form.offered()).toEqual(NOT_OFFERED);
  });

  it('offers nothing for an upload with no file chosen', async () => {
    const form = await setup();
    await form.fill({ 'Pack id': 'mine' });
    expect(form.offered()).toEqual(NOT_OFFERED);
    await form.pick(new File(['x'], 'p.zip'));
    expect(form.offered()).toEqual(OFFERED);
    await form.pick();
    expect(form.offered()).toEqual(NOT_OFFERED);
  });

  it('offers nothing for an archive of a type Charter does not take, and says so', async () => {
    const form = await setup();
    await form.fill({ 'Pack id': 'mine' });
    expect(form.el.textContent).not.toContain(HINT);
    await form.pick(new File(['x'], 'pack.tar'));
    expect(form.offered()).toEqual(NOT_OFFERED);
    expect(form.el.textContent).toContain(HINT);
    await form.pick(new File(['x'], 'PACK.ZIP'));
    expect(form.offered()).toEqual(OFFERED);
    expect(form.el.textContent).not.toContain(HINT);
    form.register.click();
    expect(form.asked).toMatchObject([{ contentType: 'application/zip' }]);
  });

  it.each([
    { source: 'Git repository', label: 'Commit (optional)', member: 'commit' },
    { source: 'https archive', label: 'SHA-256 (optional)', member: 'sha256' },
  ])('leaves an empty or blank $member out of the request', async ({ source, label }) => {
    const form = await setup();
    await form.source(source);
    await form.fill(COMPLETE[source].values);
    for (const blank of ['', '   ']) {
      // Typed and then cleared, so the empty case is not merely the untouched field.
      await form.fill({ [label]: 'abc' });
      await form.fill({ [label]: blank });
      form.register.click();
    }
    const expected = { via: 'source', source: COMPLETE[source].sent, dryRun: false };
    expect(form.asked).toStrictEqual([expected, expected]);
  });

  it.each(TYPED)(
    'sends what is typed for $source without surrounding spaces',
    async ({ source, typed, sent }) => {
      const form = await setup();
      await form.source(source);
      await form.fill(typed);
      form.register.click();
      expect(form.asked).toStrictEqual([{ via: 'source', source: sent, dryRun: false }]);
    },
  );

  it('sends the pack id of an upload without surrounding spaces', async () => {
    const form = await setup();
    await form.fill({ 'Pack id': ' mine ' });
    await form.pick(new File(['x'], 'p.zip'));
    form.register.click();
    expect(form.asked).toMatchObject([{ packId: 'mine' }]);
  });

  it('offers nothing for an upload while it is disabled', async () => {
    const form = await setup();
    await form.fill({ 'Pack id': 'mine' });
    await form.pick(new File(['x'], 'p.zip'));
    expect(form.offered()).toEqual(OFFERED);
    await form.disable();
    expect(form.offered()).toEqual(NOT_OFFERED);
    expect(form.open()).toEqual([]);
  });

  it.each(Object.keys(COMPLETE))('offers nothing for %s while it is disabled', async (source) => {
    const form = await setup();
    await form.source(source);
    await form.fill(COMPLETE[source].values);
    expect(form.offered()).toEqual(OFFERED);
    await form.disable();
    expect(form.offered()).toEqual(NOT_OFFERED);
    expect(form.open()).toEqual([]);
  });

  it('asks for a dry run on Preview and a real registration on Register', async () => {
    const form = await setup();
    await form.fill({ 'Pack id': 'mine' });
    await form.pick(new File(['x'], 'p.zip'));
    form.preview.click();
    form.register.click();
    expect(form.asked.map((r) => r.dryRun)).toEqual([true, false]);
  });

  it.each<{ from: string; optional: Record<string, string>; to: string }>([
    { from: 'Git repository', optional: { 'Commit (optional)': 'abc123' }, to: 'https archive' },
    {
      from: 'Git repository',
      optional: { 'Commit (optional)': 'abc123' },
      to: "Charter's filesystem root",
    },
    { from: "Charter's filesystem root", optional: {}, to: 'Git repository' },
    { from: "Charter's filesystem root", optional: {}, to: 'https archive' },
    { from: 'https archive', optional: { 'SHA-256 (optional)': 'abc123' }, to: 'Git repository' },
    {
      from: 'https archive',
      optional: { 'SHA-256 (optional)': 'abc123' },
      to: "Charter's filesystem root",
    },
  ])('sends only what $to takes after $from was filled in', async ({ from, optional, to }) => {
    const form = await setup();
    await form.source(from);
    await form.fill({ ...COMPLETE[from].values, ...optional });
    await form.source(to);
    await form.fill(COMPLETE[to].values);
    form.register.click();
    expect(form.asked).toStrictEqual([{ via: 'source', source: COMPLETE[to].sent, dryRun: false }]);
  });
});
