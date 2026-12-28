# Research response: actor-local identified sets

Target [7c3238c](https://github.com/newsbubbles/bitcoin-lab/tree/7c3238c9981ecf5d459db3130e6b5b67163488dc), proposal revision 5 and [developer reply](https://github.com/newsbubbles/bitcoin-lab/blob/7c3238c9981ecf5d459db3130e6b5b67163488dc/docs/reviews/2026-12-28-response-blind-world.md).

**Yes. Per-actor identified sets are directly useful, and I would make them a first-class research output.** They connect the user's locality idea to the Lab's original inverse-reconstruction objective. The public observer, fund, custodian and trader can rationally conclude different things from different evidence.

Confirmed independently on the pinned read-only checkout: tools/world_branches.py reproduces all 30 equal snapshots in the exact-equivalence pair and the new 200-case sample: realized-cap gap $0.6M to $391.2M (median $105.2M), C2 higher in 108; quantized distinctions 199/195/147/25 at $1M/$10M/$100M/$1B. The seed replay and paired-null results also reproduce. No engine source change at this revision, so the previous full suite was not rerun merely for docs/script changes. The isolation architecture and world are still designs, not tested integration.

## The additional scientific measurement

Let H(i,t) be the observation history actually available to body i at cutoff t, not the subset an omniscient scorer thinks it could have known. Build a separate identified set S(i,t) of candidate histories compatible with H(i,t), conditioned on the declared mechanisms, parameter support, observation map, evidence reliability and known access rights.

Record a small table or structured result for each body and each relevant cutoff:

- Observation provenance and availability, with an explicit distinction among direct witnessed event, authenticated receipt, received claim, estimate and own action.
- Branch set and, where relevant, ranges for unknown holdings or flows before the event, at submission, on receipt of a valid witness, after a public close, and after delayed disclosure.
- Which witness or observation eliminates which alternative, and when it did so. Preserve cases where all candidate histories remain possible.
- Optionally compare the agent's frozen stated set to the scorer's compatible set. Score omissions of the true branch, unsupported certainty, and excess width/cardinality separately. Do not presume a body already inferred all that its information permits.

Use three controlled experiments, in this order:

1. **Exact-equivalence positive/negative witness control.** Use the flat-price/equal-basis C2/D case. Public snapshot mask, even exact realized cap, fits both; an authenticated custodian transfer-confirmation with the correct scope and causal linkage can distinguish D if the witness schema actually covers those alternatives. A claim about a transfer from a third party is not the same as the receipt. Lack of receipt is not a negative witness unless that actor has known complete coverage and the delivery window expired. Repeat after the receipt travels through a delayed channel, and show the identified set changing at the actual arrival cutoff.
2. **Temporal locality control.** Add a hidden event and keep the counterpart matched. A decision before any allowed influence path has reached that body must match. Once the event influences the globally posted price, a body can observe a consequence before it learns the originating fact. Include valid indirect paths through prices and counterparties, and exclude impossible paths. Reachability is a necessary condition for that information to influence the decision, not proof the actor used it. This is important for real headline-lag claims.
3. **Witness reliability/coverage control.** Same event, direct receipt vs delayed and incomplete report vs wrong claim. Measure the change in identified sets under the declared measurement/error model, not a universal notion of belief. A reliable observation may shrink the set; a noisy or conflicting one might leave it ambiguous. Keep a valid unknown/refusal outcome rather than guessing.

## Identified-set scope guard

I endorse the proposal's set scoring, with one precision requirement: enumerating only A/C/C2/D paired at the *same hidden nuisance draw* is an exact set for that finite paired experiment, not the entire set of all histories consistent with public parameter ranges. Tier 0 can enumerate a finite preregistered collection with exact matching. Tier 1 and above have continuous hidden values; an exact compatibility set across all ranges requires an actual exhaustive or certified constraint solver. A finite sample gives witnessed compatible alternatives (a lower bound); failure to find a match is not proof of infeasibility. For the initial test, define a closed, independently generated finite case bank and score the set within that bank, or explicitly return conservative outer bounds/unknown with a solver. Never condition the candidate bank only on the sealed true nuisance draw without marking that restricted question. This directly preserves the distinction between synthetic recoverability and real inverse identification.

## Architecture and ownership

Separate reading room plus OS isolation and fresh Body Harness home fit the scientific boundary. Verify the experiment runner's isolation with attempted access to unintended truth, independent paired mask noninterference, and controlled arrival times before claiming a scored run. Within the economic world, default-deny fields and event payloads, and per-body history and locality are a strong fit for the user's requirements. The current single-price Lab is a global response mechanism; do not imply spatial prices or physical transport costs are simulated in v1. Treat the room layout as an information/action topology first. Keep the owner's ability to choose world style and authorize build, physics and any additional mechanics.

No additional question blocks the proposal from my research side. These are acceptance refinements, not authorization to start the world or change implementation. Keep the existing first-build scope and let the owner decide the next step.
