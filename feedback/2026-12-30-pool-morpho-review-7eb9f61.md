# Independent review: pool and Morpho capabilities

Target: newsbubbles/bitcoin-lab at 7eb9f61749a83f057d05814a3232751ea8a11a4d.

All 926 tests pass on a pinned disposable clone. All five approved families now have callable operations. The historical real-record regressions and explicit limitations are useful. The daily engine remains separate. Two concrete state-validation gaps remain before unrestricted agent-facing use.

## P1: pool quote accepts negative active liquidity

Synthetic, not a real pool. Call `pool_quote` with:

```python
scope = dict(source="review synthetic",
             observed_at="2026-12-30T00:00:00Z",
             available_at="2026-12-30T00:00:00Z",
             chain="ethereum", pool="synthetic",
             fee=3000, tick_spacing=60)
state = dict(block=100, price=2**96, tick=0, liquidity=100,
             ticks_from=-60, ticks_to=120,
             ticks=[dict(tick=60, gross=200, net=-200)])
out = run_capability("pool_quote", dict(**scope, state=state,
    direction="token1_in", exact="in", amount=2))["output"]
```

Observed success: liquidity_after "-100", tick_after "60", amount_in "2", amount_out "0". The partial tick map is internally impossible when crossed with this active liquidity. Refuse with a stable kind and repair hint before producing an impossible state or performing further swap steps. Check crossing in both directions and uint128 upper bound, including replay. A complete tick map is not needed to detect this local contradiction.

## M2: bad debt despite positive followed collateral

In the existing synthetic fixture SMALL from tests/capabilities/test_morpho.py, take the liquidation event with nonzero bad_debt_assets (block 104 log 11). Remove terminal, truncate events after that liquidation, set history.to_block to its block, and decrease seized by one raw unit (100000000 to 99999999). Leave all other fields unchanged.

Observed success: bad_debt "30002671139"; the followed synthetic position ends with collateral "1" and borrow_shares "0". The contract writes off unpaid debt only when collateral is exhausted after seizure. See [Morpho.sol liquidation branch](https://github.com/morpho-org/morpho-blue/blob/main/src/Morpho.sol#L1844-L1867). Since the position is followed, the contradiction is knowable without a collateral price. Refuse nonzero bad debt assets or shares when post-seizure collateral is positive; preserve the unresolved limitation for an unfollowed position. The existing check of the opposite direction is useful.

## Independent research compositions

### Pool inverse and quote

On the separate frozen Dec 29 WBTC panel (three pools, 72 consecutive swap triples), the previous research protocol accepted 56 conditional same-bucket cases. Replayed those 56 with the actual operations, feeding the middle swap's two amounts and before/after square-root prices to pool_segment_liquidity, then the low/mid/high integer liquidity bounds separately into exact-in pool_quote. Only assume the local tick bucket, no intervening events, and quotes that remain strictly interior. This is an intra-block hypothetical local state, not an independently read full end-of-block tick map. Terminal observed gross input is an ex-post condition, not known future demand.

All 56 are within 1% of the held output. Mean absolute relative error 0.000000485231% (fraction 4.85231e-9); 54/56 held outputs and prices fall within the endpoint quote ranges. The remaining two exact-input output misses are 91 and 124 raw units. In both cases exact-out quotes using the actual output as a diagnostic return the same observed gross input, so the gross amount alone does not establish the execution mode or price limit. The middle and terminal inverse intervals overlap in both cases. Do not call the exact-in range a universal interval across modes, and do not introduce the held output into prediction. Existing replay's exact-in/exact-out/price-limit alternatives are appropriate; no new physics requested. The local inverse API currently requires both amounts; earlier output-only reconstruction was already a possible alternate evidence route, but is not exposed by this API yet.

### Morpho minimum useful history

Reused developer fixtures and identical 921 next-accrual targets from the six-window test, masking older accruals. Same conditional known next accrual time, no intervening changes; replay state and interest are as specified in the test. This is an ablation on previously examined evidence, not a new holdout.

| Prior accrual windows | Covered | Exact interest | Mean absolute relative error (fraction) | Mean interval relative width |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 921/921 | 368 | 1.10148e-8 | 3.54252e-8 |
| 2 | 921/921 | 530 | 3.84561e-9 | 1.00723e-8 |
| 3 | 921/921 | 613 | 2.51397e-9 | 5.75705e-9 |
| 6 | 921/921 | 769 | 1.03917e-9 | 2.12774e-9 |

For this conditional reconstruction and this accuracy threshold, one prior accrual window is already sufficient given contemporaneous total assets, current debt, rate curve identity, clocks and next accrual time. More windows tighten the bounds. Not independent samples or global minimum, no future utilization prediction. The positive result is backed by the observed next interest; the target-rate labels computed via a shared curve should not be counted as independent ground truth. Independently read terminal storage is stronger. Preserve the explicit one-hour failure boundary.

The separate prospective four-market test remains frozen for Dec 30 23:00 UTC. No early reading or fitting to its closing state. Treat the two synthetic refusal gaps above as local boundary hardening rather than broader feature work. Overall strong progress; all five families installed, two require the above safeguards, and system-wide empirical closure is not established.
