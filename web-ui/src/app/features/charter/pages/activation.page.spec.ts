import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';

@Component({ template: '' })
class Stub {}

const PAGE = '/activations/my-project';

async function setup(port: FixtureCharterPort) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'activations/:activationId', component: Stub },
        { path: 'activations', component: Stub },
      ]),
      provideSpartanHlm(),
      { provide: CharterPort, useValue: port },
    ],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl(PAGE);
  const fixture = TestBed.createComponent(ActivationPage);
  fixture.componentRef.setInput('activationId', 'my-project');
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  await settle();
  const el = fixture.nativeElement as HTMLElement;
  // The confirm dialog is rendered in the body, outside the page.
  const dialog = () => document.body.querySelector<HTMLElement>('[role="alertdialog"]');
  const press = async (text: string, root: HTMLElement | null = el) => {
    const button = Array.from(root?.querySelectorAll('button') ?? []).find(
      (b) => b.textContent?.trim() === text,
    );
    expect(button).toBeDefined();
    button!.click();
    await settle();
  };
  const confirmDelete = async () => {
    await press('Delete');
    await press('Delete', dialog());
  };
  const writes = (method: string) =>
    port.calls.filter((c) => c.method === method).map((c) => c.args);
  return { el, router, dialog, press, confirmDelete, writes, settle };
}

describe('ActivationPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.replaceChildren();
  });

  it('asks for confirmation before a delete, and cancelling sends nothing', async () => {
    const page = await setup(new FixtureCharterPort());
    await page.press('Delete');
    expect(page.dialog()).not.toBeNull();
    expect(page.writes('deleteActivation')).toEqual([]);

    await page.press('Cancel', page.dialog());
    expect(page.writes('deleteActivation')).toEqual([]);
    expect(page.router.url).toBe(PAGE);

    await page.confirmDelete();
    expect(page.writes('deleteActivation')).toHaveLength(1);
  });

  it('opens the list of activations only once Charter has deleted', async () => {
    const port = new FixtureCharterPort();
    const sent: [string, string][] = [];
    let answer!: (result: Result<null>) => void;
    port.deleteActivation = (id, ifMatch) => {
      sent.push([id, ifMatch]);
      return new Promise((resolve) => (answer = resolve));
    };
    const page = await setup(port);
    await page.confirmDelete();
    expect(sent).toEqual([['my-project', '"sha256:etag"']]);
    expect(page.router.url).toBe(PAGE);

    answer(ok(null, 204));
    await page.settle();
    expect(page.router.url).toBe('/activations');
  });

  it.each([
    ['refuses', refused({ title: 'Precondition Failed', status: 412 }), 'Precondition Failed'],
    ['does not answer', unavailable('charter', 'ECONNREFUSED'), 'Charter could not be reached'],
  ])('stays and says so when Charter %s the delete', async (_, answer, shown) => {
    const page = await setup(new FixtureCharterPort({ deleteActivation: answer }));
    await page.confirmDelete();
    expect(page.writes('deleteActivation')).toHaveLength(1);
    expect(page.el.textContent).toContain(shown);
    expect(page.router.url).toBe(PAGE);
  });

  it('stays on the page after a successful write that is not a delete, ready for the next', async () => {
    const page = await setup(new FixtureCharterPort());
    await page.press('Select');
    expect(page.writes('selectArtifact')).toHaveLength(1);
    expect(page.router.url).toBe(PAGE);

    await page.press('Select');
    expect(page.writes('selectArtifact')).toHaveLength(2);
  });

  it('sends one write, however often it is pressed before Charter answers', async () => {
    const port = new FixtureCharterPort();
    let sent = 0;
    port.selectArtifact = () => {
      sent++;
      return new Promise(() => {});
    };
    const page = await setup(port);
    const select = Array.from(page.el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Select',
    );
    // Twice at once, before the page can switch the button off.
    select?.click();
    select?.click();
    await page.settle();
    expect(sent).toBe(1);
    expect(select?.disabled).toBe(true);
  });

  it('offers no delete while the activation is not read', async () => {
    const page = await setup(
      new FixtureCharterPort({ activation: unavailable('charter', 'ECONNREFUSED') }),
    );
    const remove = Array.from(page.el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete',
    );
    expect(remove?.disabled).toBe(true);
  });

  it('saves the stored packs with the added one, and only once the choice differs', async () => {
    const page = await setup(new FixtureCharterPort());
    const packs = page.el.querySelector('app-pack-chooser');
    const save = Array.from(packs?.querySelectorAll('button') ?? []).find(
      (b) => b.textContent?.trim() === 'Save packs',
    );
    expect(save?.disabled).toBe(true);

    const python = Array.from(packs?.querySelectorAll('label') ?? []).find(
      (l) => l.querySelector('span')?.textContent === 'python',
    );
    python?.querySelector('input')?.click();
    await page.settle();
    await page.press('Save packs');

    expect(page.writes('replaceActivation')).toEqual([
      [
        'my-project',
        expect.objectContaining({ packs: [{ packId: 'foundation' }, { packId: 'python' }] }),
        '"sha256:etag"',
      ],
    ]);
    expect(page.router.url).toBe(PAGE);
  });
});
