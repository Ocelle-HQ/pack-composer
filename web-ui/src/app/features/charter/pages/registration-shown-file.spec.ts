import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { refused } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { RegistrationPage } from './registration.page';

const UPLOAD = 'Upload an archive';

/** The page, ready to register `mine`, with `first` chosen and already previewed once. */
async function setup(first: File) {
  // A refusal ends the registration at once, so the form can be used again.
  const port = new FixtureCharterPort({
    registerFromArchive: refused({ title: 'Archive refused', status: 422 }),
  });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(RegistrationPage);
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  await settle();
  const form = (fixture.nativeElement as HTMLElement).querySelector('app-registration-form')!;
  const packId = form.querySelector('input:not([type])') as HTMLInputElement;
  for (let i = 0; i < 10 && packId.disabled; i++) await settle();
  expect(packId.disabled).toBe(false);

  const field = () => form.querySelector('input[type="file"]') as HTMLInputElement;
  const pick = async (file: File) => {
    Object.defineProperty(field(), 'files', { configurable: true, value: [file] });
    field().dispatchEvent(new Event('change'));
    await settle();
  };
  const choose = async (source: string) => {
    const label = Array.from(form.querySelectorAll('fieldset label')).find(
      (l) => l.textContent?.trim() === source,
    );
    const radio = label!.querySelector('input') as HTMLInputElement;
    radio.checked = true;
    radio.dispatchEvent(new Event('change'));
    await settle();
  };
  const [preview, register] = ['Preview (dry run)', 'Register'].map(
    (text) =>
      Array.from(form.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === text,
      ) as HTMLButtonElement,
  );
  const press = async (button: HTMLButtonElement) => {
    button.click();
    await settle();
  };
  const offered = () => [!preview.disabled, !register.disabled];
  /** The pack id and the archive of each request, in order. */
  const sent = () =>
    port.calls.filter((c) => c.method.startsWith('register')).map((c) => c.args.slice(0, 2));

  packId.value = 'mine';
  packId.dispatchEvent(new Event('input'));
  await pick(first);
  await press(preview);
  expect(sent()).toHaveLength(1);
  expect(sent()[0][1]).toBe(first);
  return { field, pick, choose, preview, register, press, offered, sent };
}

describe('The archive a registration sends', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each(['Git repository', 'https archive', "Charter's filesystem root"])(
    'is forgotten when the source is switched to %s and back, until another is chosen',
    async (other) => {
      const [first, second] = [new File(['1'], 'first.zip'), new File(['2'], 'second.zip')];
      const page = await setup(first);

      await page.choose(other);
      await page.choose(UPLOAD);
      expect(page.field().files).toHaveLength(0);
      expect(page.offered()).toEqual([false, false]);
      await page.press(page.preview);
      await page.press(page.register);
      expect(page.sent()).toHaveLength(1);

      await page.pick(second);
      expect(page.offered()).toEqual([true, true]);
      await page.press(page.register);
      expect(page.sent()).toHaveLength(2);
      expect(page.sent()[1][0]).toBe('mine');
      expect(page.sent()[1][1]).toBe(second);
    },
  );

  it('is kept when the source already chosen is chosen again', async () => {
    const first = new File(['1'], 'first.zip');
    const page = await setup(first);

    await page.choose(UPLOAD);
    expect(page.field().files).toHaveLength(1);
    expect(page.offered()).toEqual([true, true]);
    await page.press(page.register);
    expect(page.sent()).toHaveLength(2);
    expect(page.sent()[1][1]).toBe(first);
  });
});
