# Red proof

Each commit's tests were run on the code just before that commit. Messages are shortened with "…". "2 pages" means the pages of a pack and of an activation.

## Sections (T001)

15 fail and 6 pass.

| Test | Message seen |
|---|---|
| From unavailable and from refused, the focus goes to the section once that is ready, empty or loading (6 tests) | expected &lt;body&gt; … to be &lt;div&gt; |
| It goes to the button that asks again after another failure | expected [] to deeply equal [ [ { preventScroll: true } ] ] |
| The content goes, by the frame or by the page itself: to "Try again", and to "Read it again" (4 tests) | expected 'Charter is unavailable. …' to be 'Try again' |
| The same and there is nothing: to the section (2 tests) | expected &lt;body&gt; … to be &lt;app-charter-view-frame&gt; |
| A newer list without the row that had the focus: to the section | expected &lt;body&gt; … to be &lt;app-charter-view-frame&gt; |
| The Connection page: from a link in a section to "Try again" | expected 'Connection This page …' to be 'Try again' |

Guards: focus moved elsewhere or dropped is left alone (2 tests), so is focus that the page itself moved while the answer was drawn, and focus in content that stays (3 tests).

The first review found that the frame looked too late, in an effect, for content that the page itself removes. With that frame, the 4 tests for such content failed, and all others passed. The landing review found that a ready section could still lose a row that had the focus; that test came then.

## Later pages (T002)

38 fail and 6 pass.

| Test | Message seen |
|---|---|
| One button, not two (2 failures, 2 pages) | expected [ 'Try again', 'Load more' ] to deeply equal [ 'Try again' ] |
| The reason and the focus on the button stay while it is read (2 failures, 2 pages) | expected … to contain 'Charter is unavailable' |
| "Load more" stays at the first press (2 pages) | expected [] to deeply equal [ 'Load more' ] |
| The focus on the first artefact that came, after the first press and after asking again, with and without more to come (2 pages) | expected … to be 'D_3' |
| Nothing came: on "Load more", or after the list (both presses, 2 pages) | expected … to be 'Load more'; expected &lt;body&gt; … to be null |
| The list is read anew: on "Load more", pressed or not (2 pages) | expected … to be 'Load more' |
| The list is read anew and that fails, or is empty: on the button, or on the section (3 cases, 2 pages) | expected … to be 'Try again'; expected null to be 'Answer' |
| The list keeps why a later page failed, marked as refreshing (2 failures) | expected { status: 'loading' } to match object { status: 'refused', … } |

Where the message names a text that is not the button's, the focused element was the body, whose text is the whole page.

Guards: focus moved elsewhere or dropped is left alone (both presses, 2 pages), so is focus that the page itself moved while the answer was drawn (2 pages).

## Breaks

Each part of the fix was broken alone, and the 72 tests of the frame, the later pages, the list and the Connection page were run.

| Break | Tests that fail |
|---|---|
| the frame moves the focus wherever it was | 6 |
| the frame watches its button only | 14 |
| the frame does not watch its content while it stays ready | 1 |
| the frame does not look whether somebody moved it | 36 |
| the frame looks at the same moment as its content | 21 |
| the frame ignores the button that asks again now | 10 |
| the frame scrolls to that button | 1 |
| the frame does not go to the section | 11 |
| going to a part of the page scrolls | 6 |
| the later page moves the focus wherever it was | 4 |
| it does not look whether somebody moved it | 2 |
| it does not watch whether there is more | 2 |
| it does not go to the place after the list | 12 |
| it scrolls | 8 |
| "Load more" goes while it is read | 6 |
| the start of the later page is not forgotten | 2 |
| it is the wrong row | 16 |
| a second press sends a second request | 4 |
| the reason goes | 6 |
| there is more while a page is asked for again | 2 |
| a refused later page says "Read it again" | 2 |

## With the fix

126 web UI tests after the first commit and 170 after the second (105 before), none of the earlier ones edited; 20 host tests; the production build without a budget warning.
