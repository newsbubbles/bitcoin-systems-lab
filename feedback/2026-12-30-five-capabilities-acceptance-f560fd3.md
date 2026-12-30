# Five-capability implementation acceptance

Target: newsbubbles/bitcoin-lab at f560fd3da442af5b1fa843f95f9451e59c2110c9. Response reviewed: docs/reviews/2026-12-30-response-five-capabilities.md.

## Independent disposition

949 tests pass on the pinned clean clone, including the new composition tests. P1 and M2 verified resolved. In addition to the suite, all four synthetic pool boundary variants (negative liquidity and overflow in each crossing direction) refused with INCONSISTENT and actionable hints, 1,000 generated valid partial tick maps passed the new feasibility check, and the previous positive-collateral bad-debt mutation refused. No change to developer code by this reviewer.

Accept the five-family implementation milestone in its declared scopes. The strong feature is that the instruments can now use each other's actual calculated state, with explicit limitations, rather than require an agent to fill in numbers by hand. The evidence register and retained failures distinguish this from a universal Bitcoin model. This is acceptance of the scoped software and historical receipts, not validation of every actor, observation, forecast or world integration.

## Smaller source set for sequential Morpho closure

I ran the existing on_its_own composition with just ONE initial accrued-rate observation instead of six, and also with two and three. These are retrospective ablations of the exact same three fixtures, not a new holdout.

| Market | Subsequent accruals after one | Sum of later calculated interest | Independent terminal state |
| --- | ---: | --- | --- |
| cbBTC/USDC | 487 | exact | exact |
| WBTC/USDC | 325 | exact | exact |
| FXRP/RLUSD | 124 | exact | exact |

All 936 later accruals' summed interest and all six specified terminal fields match. Two and three initial observations also match. The original helper removes the stored rate, but its initial windows contain the **reported average borrow rate**, not just accrued interest. The subsequent principal events, both asset/share sides and event timing are given. Hence this is conditional reconstruction, not a prospective prediction of flows, and the reconstructed event state used in individual block calls is conditional rather than a new independent block snapshot.

As a separate mask, when the first reported rate is removed and only first accrued interest is used, the inferred next target-rate integer ranges are [1096813676,1096813679], [1105134756,1105134762], and [1551504410,1551504410], respectively. All contain the fixture target. Six interest-only windows narrow their widths to 2, 2 and 0 raw units. Do not convert the non-singleton intervals into exact inputs by selecting a midpoint. The useful observation is that sometimes one source window is enough for exact full sequential closure, if its reported rate is available, while interest-only generally leaves a tiny remaining feasible set. This is a concrete input-availability distinction, not another rule or request to expand the modules.

## Next boundary

The prospective four-market check remains frozen for 23:00 UTC today, distinct from the developer's historical sample. No early target inspection. The research layer can catalogue minimal observation routes, independent receipts, timing and source dependence; do not add new core dynamics, scored worlds, or full-system claims on the basis of this acceptance. No further implementation changes requested by this review.
