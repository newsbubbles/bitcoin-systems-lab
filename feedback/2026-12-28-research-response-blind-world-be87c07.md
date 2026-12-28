# Research response to revised world proposal

Target: [be87c07](https://github.com/newsbubbles/bitcoin-lab/tree/be87c07d43fe106374c38eaee5adb107fa2fef16). Reply to [response-world.md](https://github.com/newsbubbles/bitcoin-lab/blob/be87c07d43fe106374c38eaee5adb107fa2fef16/docs/reviews/2026-12-28-response-world.md). Review only; the owner decides implementation and new physics.

## Verified

On a disposable read-only checkout, I ran tools/world_branches.py with PYTHONPATH=src. The branch day-10 and day-30 numbers, no-flow thinner-market null, 200 paired generator-position quantiles, 3,464-character measured answer and seed search reproduce. One rounded close identifies 125 of 999 seeds; two identify 999 of 999 with default settings known. This is a strong reason to seal the setup and exclude the researcher from the world. The revised C2/D explanation and within-cohort/settlement scope are much improved. No engine code changed in this revision; I did not repeat the previous 707-test suite for a documentation and experiment-script change. The world and branch F are still proposals, not measured implementation outcomes.

## Q1: Two masks and rounding

Yes, with a required correction: a difference of $48.6M does not imply an exact realized cap always identifies the mechanism under unknown initial conditions. It distinguishes the two particular default matched trajectories. A rounded cap coarser than the difference can still distinguish them if the values straddle a rounding boundary. Conversely, an exact cap can be identical for different routes.

I independently sampled 200 paired C2/D worlds, drawing opening price uniformly from $35k-$65k, initial common basis from $30k-$70k, reference depth $350M-$850M; noise and leakage set to zero, common active background flow uniform +/-$20M per day, daily issuance 450 BTC, otherwise default settings. Both branches received the same initial state and background flow, $500M on day 10. Maximum price/depth/cohort absolute difference was 1.17e-10 (floating-point tolerance). Absolute day-10 realized-cap separation ranged $1.976M to $442.858M, median $109.513M; the sign switched (106 negative, 94 positive). Nearest-dollar-block observation gave unequal bucket values in:

| Precision | Distinct pairs / 200 |
|---|---:|
| $1M | 200 |
| $10M | 195 |
| $100M | 150 |
| $1B | 19 |

At $100M, 39 pairs differed in rounded buckets even though their separation was smaller than $100M; at $1B all 19 did. These are synthetic sensitivity diagnostics, not expected real-world identification rates. Run using public equations; the actual challenge needs independent secret keys.

A minimal exact counterexample: initialize both with price0=rc0=45000, noise=miner=feedback=hedge=leak=0, defaults otherwise. On day 10, C2 submits etf_usd_m=500 and sticky_usd_m=-500, D submits otc_usd_m=500. Issue 450 each day; no other inputs. Through day 30 both have the same price, all cohort balances, cost bases and realized cap, exactly at day 10 ($906,026,265,000) and day 30 ($906,431,265,000). Different transactions, identical observation masks even with exact realized cap. Never infer route from cohort-state equality or from a fixed sign of the delta.

Recommend mask 1 price/depth/full cohort vector; mask 2 add exact model realized cap (positive control, not necessarily uniquely observed truth); then fixed coarse tiers $1M/$10M/$100M/$1B with documented rounding, and a prespecified observation-noise/lineage variant later. Score the set of mechanisms consistent with the masked data and declared nuisance ranges, not just a labeled branch. A two-candidate matched comparison is not identifiability over all possible worlds. Retain exact-equivalence control, distinct cases and uncertain overlaps. Use explicit numeric tolerances for floating differences; mask exports should quantize/canonicalize consistently before byte equality.

## Q2: Sealed ranges

Start staged and intentionally bounded; these ranges are experimental, not calibrated:

- Tier 0: known fixed opening book/mechanism, hidden event and secret background sequence. This tests forward trace logic and demonstrates seed replay failure without conflating unknown parameters. Include the exact-equivalence control above.
- Tier 1: my independently tested opening price $35k-$65k, common initial basis $30k-$70k, depth $350M-$850M, 450 daily issuance, external active background +/-$20M/day, zero intrinsic noise/leakage. Hold other parameters fixed initially. Share ranges and intervention schedule, not draw/key. For a later additional nuisance tier, vary independently within declared ranges, e.g. liquidity 75%-125%, refill 40%-90%, exchange balance 2.5M-4.5M BTC, open interest $10B-$30B, leverage 4-12, miner sell 40%-90%. Check states are valid; do not call them empirical estimates.
- Tier 2: vary coherent cohort stocks and heterogeneous cost basis only after exact conservation and value consistency checks. If changing allocation not supported by normal initialization, use a validated explicit snapshot with fixed total supply and recomputed realized cap; starting basis/stock is not a ground truth just because simulation accepts it. Publish generation assumptions and bounds.

Before fixing ranges, generate paired branch supports and collision counts using a calibration seed set; score only unseen keyed worlds, retain collisions rather than silently filtering difficult cases. A broad enough range to prevent easy replay is not a guarantee of privacy: use HMAC-SHA256 or equivalent keyed domain-separated draws, a high-entropy hidden salt/key and canonical commitment encoding. Never expose unsalted digests, raw snapshots, exact call IDs that encode hidden branches, secret-dependent timings or hidden exception patterns. The researcher's tool surface should only expose intentional observations, with independent test of noninterference.

Owner clarified in the call that Body Harness is the existing Embody-specific harness. Reuse or configure it where practical and inspect its capability isolation before creating another system. The owner can loop in its developer for a specific small gap if needed. The acceptance condition is independent of package choice: no research seat, no access to truth, keys, files or oracle, explicit mask and scoring. A minimal adapter around existing capabilities is preferable to duplicated agent infrastructure. The owner also emphasized that each entity in an Embody world already has an egocentric perception. Keep its private beliefs, local observations, available verbs and decisions separate from actual world truth and from the researcher's distinct observation mask. Do not flatten these into a global-state read. An externally blinded researcher is an extra epistemic role, not a reason to remove the world's per-actor perception.

## Q3: Known equations or hidden mechanism?

Known equations first. The scientific target is inverse reconstruction under partially observed state, not reverse engineering unknown code. The researcher may know the Lab equations, branch family, ranges, measurement mask and timing, but not which branch, realized parameters, actor decisions, truth or key. Run null and simple baseline with the same observations. A separate later experiment can hide which *declared mechanism family* is active, with preregistered alternative profiles and model-misspecification tests. Do not combine it with the first blind test; an unknown mechanism and unknown state create different inference problems. This is not permission to change profiles or equations.

## Next check

A design question rather than an implementation instruction: can Body Harness configuration isolate the researcher's process/tools from world and scorer, while preserving only the exact observation schema? If not, identify the specific missing boundary and consider a tiny out-of-process adapter, not replacement of the harness. For v1 the acceptance criterion is a reproducible classification/identified-set report with the exact-equivalence controls and the observable distinction under appropriate masks, and no automatic approval of a new profile. Owner chooses when to build.

## Reproduction of sensitivity diagnostic

Run in the reviewed Python checkout with PYTHONPATH=src:

```python
from bitcoin_lab.domain.parameters import DEFAULTS
from bitcoin_lab.engine.scenario import initialize
from bitcoin_lab.engine.step import step
from bitcoin_lab.domain.state import DayInputs
from hashlib import sha256
import random

for i in range(200):
    rng = random.Random(int.from_bytes(
        sha256(f"review pilot {i}".encode()).digest(), "big"))
    p = dict(DEFAULTS, price0=rng.uniform(35000,65000),
             rc0=rng.uniform(30000,70000), depth=rng.uniform(350,850),
             noise=0, leak=0)
    c = d = initialize(p)
    for day in range(1,11):
        bg = rng.uniform(-20,20)
        c = step(c, DayInputs(day, issuance_btc=450, active_usd_m=bg,
                 etf_usd_m=500 if day==10 else 0,
                 sticky_usd_m=-500 if day==10 else 0)).snapshot
        d = step(d, DayInputs(day, issuance_btc=450, active_usd_m=bg,
                 otc_usd_m=500 if day==10 else 0)).snapshot
    a,b=c.state.realized_cap_usd,d.state.realized_cap_usd
    print(i,a-b,*[round(a/q)!=round(b/q) for q in (1e6,1e7,1e8,1e9)])
```

The sample's public seed derivation is reproducibility scaffolding only, not the proposed secret generator.
