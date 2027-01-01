---
affected_files: []
cycle_number: 1
mission_slug: review-of-round-2-01MB69KZ
reproduction_command:
reviewed_at: '2026-12-31T15:50:37Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# Review of WP01: changes needed

Two things must be fixed. Each was shown by a run on the last link (77).

## 1. The list of a pack can mix two revisions, and nothing says so (link 93)

Where: `web-ui/src/app/features/charter/state/pack.state.ts`, `revisionOf`, its last line; commit 0bb549f5.

`revisionOf` now takes the revision that was there before and after a page as the revision of the page, although the
fingerprint says that something changed in between. When the pack was replaced before the page and put back right after
it, the page is of the other revision.

How to see it, with the stand-in of `pack-replaced.spec.ts`:

1. Open the pack at revision "one".
2. Set `foundation` to "two". Let `charter.after` set it back to "one" once `foundation/artifacts?kind=tactic` is answered.
3. Choose "tactic", then press "Load more".

The rows are `two-1, two-2, one-3, one-4`. There is no note, and the list does not stop.

The same rule takes away a note. Set `foundation` to "two", call `reloadAll()`, put it back to "one" after the first
page and before the facts are answered: rows of "two" stand under the facts of "one", without the note.

With `pack.state.ts` as it was before the mission, both cases are right: the list stops, and the note is there. So this
is new. It takes a change and its undoing around one read, which is rare. But SC-002 says "In 0 orders of answers", and
`docs/architecture.md` says "The list of a pack holds one revision".

Needed: a list goes on only when the revision of its first page is proved. The equality before and after is no proof
when the fingerprint moved. Add both cases as tests. The test "goes on when another pack changed before and after its
first page" asks for the opposite and has to change: in that case the list stops and starts over, as before.
Correct `plan.md` ("Which revision a list is of") and the lines in `red-proof.md` and `test-joins.md` that name this rule.

## 2. A guarantee has no test any more (link 90)

Where: `web-ui/src/app/features/charter/pages/focus-while-changing.spec.ts`; commit 29ebfb2a.

"Is there to press again when the change is refused" went for six of seven buttons, because all use the same part. But
"Save packs" and "Apply" each get their own `[disabled]` in `activation.page.ts`, and that is what can go wrong.

Two breaks, one at a time: add `|| state.outcome()?.kind === 'refused'` to `[disabled]` of `app-pack-chooser`, and to
that of `app-preset-apply`. The button is then locked after a refusal.

| Break | Test file before the join | Joined file | All specs of pages, state and organisms |
|---|---|---|---|
| Save packs is locked after a refusal | 1 fails | 0 fail | 0 of 742 fail |
| Apply is locked after a refusal | 1 fails | 0 fail | 0 of 742 fail |

The browser checks of these two buttons only take the answer "ok".

So NFR-002 is not met, and two sentences of `test-joins.md` are not true: "A test went only where another one fails on
the same breaks" and "No break that the old tests caught gets past the joined ones".

Needed: a test after a refusal for each button that has its own condition, and the two breaks in the table.

## Smaller, please take along

- That the note stays after another filter once a list started over has no test. Setting `listStartedOver` to false
  when a filter is read passes every test tried, for a pack and for an activation.
- `docs/architecture.md`: "Only when a pack's fingerprint is missing ... nothing is said" leaves out that the note is
  there after a list started over.

## What held

The other points of the plan were read and no fault was found in them. Breaks of the start-over, of the size of a page,
of the name of a section and of the part below a list were caught. That a button whose row moved is held is caught by
the browser check only. In which phase the notice and the note hand the focus on, no web UI test that was run tells.
The table of violations is a table at both widths.
