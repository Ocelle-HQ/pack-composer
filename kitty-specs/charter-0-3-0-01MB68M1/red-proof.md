# Red proof

## Without the change

The new and changed tests with the product code of `main` (adapter, list, body, mission type, page of an item) and the version constant at `0.2.0-rc.10`: 21 of 49 failed: 18 of the 22 new tests, and 3 of the list's that now go by the links of 0.3.0. The four new ones that pass there hold what must stay as it was: the own address for a kind without a state and what it says, a whole answer without the kind's member, and the name as title. The two tests of the connection page fail, the second because the constant is named as the version the interface was written for.

`app.spec.ts` takes its version from the stand-in and stays green. `connection-version.spec.ts` holds the version itself.

## One fault at a time

Joined tests hold what the single ones held. Each fault was put in alone, the four spec files run, and the fault taken out again.

| Fault | Tests that fail |
|---|---|
| Any 404 of `/meta` sends the read to the item's own address | 2: refused as Charter refuses it; what the own address says |
| Any refusal of `/meta` does | 1: refused as Charter refuses it |
| The own address' bare 404 is given back | 1: names the kind |
| The id is not encoded | 1: under the encoded names |
| `completeness` is shown as part of the rest | 5 |
| A member named like a standing is always left out | 1: as in a pack |
| It never is | 2: follows the body; empty rest |
| Empty members are shown | 1: empty rest |
| Only `partial` is said, no other word | 1: Charter's word |
| `complete` is said too | 1: under the name of its kind |
| Only `meta` makes a link | 1: the anti-pattern |
| Only `effective-artifact` does | 3 |
| The title is never the name | 1: title or name |
