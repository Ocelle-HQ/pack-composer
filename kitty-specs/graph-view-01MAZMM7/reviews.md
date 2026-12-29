# Reviews of the specification and the plan

Six fresh reviewers, each with a profile loaded and without the author's conclusions. All findings were accepted; none was deferred.

## Specification

**Requirements** (10 findings): the direction of a tension, measurable limits, unreachable states, the wording for a node that is not listed, glossaries, contrast that axe does not judge, and the packs half as a separable story. Changed in the text; the last one is a choice for the operator.

**Charter's answers** (8 findings):

| Finding | Done |
|---|---|
| The graph leaves out relations to things not in force; "no relations" would be false | Terms, US1, edge cases; the page says it and links to all references |
| Two scenarios about packs Charter refuses cannot occur | Replaced |
| Titles cost 4 requests, not 16, from the same moment | Measured again; now a choice for the operator |
| `revision` alone does not identify the answer | The fingerprint is compared too |
| A tension has no direction and can lack a reconciling artefact | US1 |
| Several versions can be replaced | US1, FR-006 |
| Pictures and readability numbers were missing | Added |
| No recorded activation has an empty graph | Hand-made answer |

## Plan

**Accessibility and design** (10 findings):

| Finding | Done |
|---|---|
| `requires` stood on both sides and read as the opposite direction | Headings are small sentences; pictures redone |
| Choosing a pack showed its result below the window | Panel above the picture, focus on its heading |
| The filter was silent and could leave an empty page | A line with the number of matches |
| Links under 24 pixels | NFR-003 and a measured test; list and panel redone |
| The text was unfair to the map | Picture at 38 nodes, wording |
| The fixed header can hide the focus | Scroll offset and a test |
| Back lost the typed text | Kept in the address |
| Toned-down boxes missed the contrast rule | Boxes keep their contrast |
| Two choices of the operator had no picture | Titles and "Needed by" pictured |
| Unclear names | Reworded |

**Architecture** (9 findings):

| Finding | Done |
|---|---|
| `main` has no browser tests | Open the pull request after 22; until then proof in the throwaway merge |
| A mission type's answer lacks the fields the page expects | Links from the route, missing fields left out, a test with a real answer. The fault of the existing page is reported |
| Focus after Back from another page | Every navigation inside the application |
| "Read again" read only the graph | One action for all three |
| Requirements without a test | Rows added |
| The fixtures could not give the states | Answers by activation id |
| The concerns were not as separate as said | List and address moved into IC-02 |
| More documentation changes than listed | Listed |
| Two open branches disagree on the route `activations/new` | Recorded for the merge |

## Changed parts of the plan, and the work packages

**Architecture** (9 findings, tried out against the installed router):

| Finding | Done |
|---|---|
| "Read again" would read the body twice and drop the old one | Keys compared by value, WP01 |
| No mechanism kept the opened kinds | In the state of the history entry |
| Two packages at once in one checkout | One after the other |
| Nothing chosen looks like loading for ever | `artifactChosen` |
| Choosing what is chosen moves no focus | Not a link |
| The typed text can disagree with the address | The field follows the address after each navigation |
| Tests of Back would test nothing | The harness has to listen to the history |
| Values that organisms may not import, types not given | Written out; `urn.ts` without imports |
| A failed navigation removes the text from the address | Accepted and noted |

**Tests and spec** (12 findings):

| Finding | Done |
|---|---|
| The picture would be tested with 2 packs | A switch to the recorded 19 |
| Line tests would pass without lines | The lines are counted first |
| "No relation" on a node that has a tension | Condition and a fixture |
| Focus lost while the graph or the offering is still read | Heading by address; the panel is waited for |
| Focus lost when a pressed button goes away | A target for each |
| Two false sentences about titles | One wording for each status |
| Revision, fingerprint and the way to the list in no package | WP02 T012 |
| Kind of a tension's other side | Links with kind and title |
| A step did not say what the graph leaves out | Said for every node |
| Numbers in a narrowed list | They count the matches |
| New notices not heard and not checked | One live region; states added to the axe run |
| An old title vanishing on "Read again" | Tested with promises held back |

Found by the author while checking: lines drawn over text keep axe from judging the contrast below. They are now drawn only in the gaps.
