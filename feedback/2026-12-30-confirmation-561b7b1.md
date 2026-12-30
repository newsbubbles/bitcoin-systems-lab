# Review confirmation: three capabilities, version 2

Target: newsbubbles/bitcoin-lab at 561b7b1bbe685fd70a748ba798d90d402c242df2.

## Disposition

M1, C1 and C2 from the previous review are resolved for the reproduced cases. The complete pinned test suite passes independently: 804 tests. Additional independent checks: 90 contract-trigger combinations (including missing notice and conditions, and threshold equality), and 1,600 integer cash/expense combinations including infeasible closing cash, all agree with their expected conditional outputs. The P47 twelve-fund test and IBIT settlement are now permanent regressions. The reported facts-service overlap is corroboration of source transcription, not independent predictive evidence.

The shared engine remains outside this scope. Keep the lender's legal action and physical hash rate distinct from the conditional calculation. The clock checks can reject impossible declared times, but publication time still depends on the evidence manifest. A generic upper-LTV reached flag should not be interpreted as satisfying a release condition; the new top-up output correctly leaves other triggers unresolved.

## Reduced-evidence composition

A retrospective masked-input test of the actual `fund_cash_route/2` on the newly committed P47 fixture:

All twelve gross creation and redemption amounts remain given. The nine funds with both in-kind sides measured provide the available report groups. Mask all other in-kind sides, rather than assuming zero. Exhaustively called the operation on all 512 subsets of those nine groups. Gross-only cash range: [-31,001,627,077, +31,865,877,625] USD. The best two-group upper bound is still +894,094,945. Exactly two three-group combinations establish a strictly negative cash route:

| Known in-kind report groups | Cash net lower bound | Upper bound |
| --- | ---: | ---: |
| ARKB, FBTC, IBIT | -10,847,763,208 | -1,614,080,055 |
| BITB, FBTC, IBIT | -12,232,219,208 | -312,104,055 |
| All nine measured groups | -8,888,297,986 | -3,831,408,231 |

Net capital remains +864,250,548 throughout. Three is the minimum number of *these measured groups* for identifying the sign given all gross fields in this historical sample. This does not establish a global minimum, predict the next quarter, or measure exchange buying/selling. The three other routes remain unknown. This is a useful example of System Sudoku operating with missing observations, not a new law or a new feature request.

Reproduce in the existing pinned fixture `tests/capabilities/fixtures/funds_filings_2026.json`: construct the products as in `test_the_research_total_of_twelve_funds`; iterate combinations of the nine complete groups, passing null for both in-kind sides outside each subset. Compare output cash_net.high with zero, retain the intervals and net_capital. The primary three-group set and alternative are frozen for future Q4 filings; do not reselect them using the held period. No further change requested for these three families at this checkpoint. Pool and Morpho work remain the next approved local capabilities.
