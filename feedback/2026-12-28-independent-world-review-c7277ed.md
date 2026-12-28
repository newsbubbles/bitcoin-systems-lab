# Independent research review: Paper Market v1

Reviewed 2026-12-28. Target [bitcoin-lab-world c7277ed](https://github.com/newsbubbles/bitcoin-lab-world/tree/c7277ed556844d45191437c604bf550579c7bf74), discovered through [bitcoin-lab 12f08e0](https://github.com/newsbubbles/bitcoin-lab/commit/12f08e0292321f15c4606fd894b7ce2ae3b25e82). Pinned dependencies: Bitcoin Lab 7c3238c9981ecf5d459db3130e6b5b67163488dc and Embody b7cc9a750430ccc825e61710b126d480fdb6985d. This is review feedback, not a change to either implementation or its physics.

## What passed

Clean disposable checkout; Python 3.12.16, `uv sync --locked`, then `uv run --locked pytest -n 6`: **186 passed**, 45 multiprocessing fork deprecation warnings, 116.45 seconds. The suite includes the served reading-room player session, paired masks, malformed arguments, freeze-on-submit, matched world states, cash/coin auditing and replay. Good progress: the evidence-only reading room, finite bank versus open lower bound, and explicit synthetic-world scope are preserved. The README correctly says a Body Harness mind has not taken the blind test. This review did not run a paid agent, modify the Lab, or establish real-market validity.

Three fresh boundary findings are worth distinguishing before calling a scored trial a test of what an actual body could know.

## W1. Raw paper-market player cursor leaks nonlocal event count (high for embodied locality, not a reading-room truth leak)

The normalized history intentionally discards global event numbers and causal IDs in [views.py](https://github.com/newsbubbles/bitcoin-lab-world/blob/c7277ed556844d45191437c604bf550579c7bf74/src/lab_world/views.py#L79-L109). That is a sensible mask for the controlled reading-room study. However, a player directly seated in the paper market sees the raw `perceive().cursor` and raw history metadata. [Embody ops at the pinned revision](https://github.com/newsbubbles/embody/tree/b7cc9a750430ccc825e61710b126d480fdb6985d) uses global sequence state for this cursor.

I independently used a real Visitor player grant in C2 and D, with identical standing confirmation/agreement policies:

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from lab_world.session import Market
from lab_world.branches import branch, merged
from lab_world.study import CUTOFFS
from lab_world.views import history

same = {"Custodian": {"config": {"confirms": True}},
        "Long-Term Holder": {"config": {"agrees": True}}}
with TemporaryDirectory() as tmp:
    results = {}
    for case in ("C2", "D"):
        m = Market(Path(tmp) / case, seed="42").configure(
            merged(branch(case), same))
        token = m.gm.invite("player", entity=m.ids["Visitor"],
                            label="review-visitor")["token"]
        seat = m.engine.session_for_token(token)
        seat.join()
        cursors = []
        for t in (CUTOFFS["before the event"],
                  CUTOFFS["public close"] - 1,
                  CUTOFFS["news wires in"] + 1):
            m.run_to(t)
            cursors.append(seat.perceive()["cursor"])
        raw = [(r["t"], r["kind"], r["seq"], r["caused_by"])
               for r in seat.history(limit=100000)]
        results[case] = cursors, raw, history(m, "Visitor")
    assert results["C2"][2] == results["D"][2]
    print(results["C2"][0], results["D"][0])
```

Observed:

| Cutoff | C2 cursor | D cursor | D minus C2 |
| --- | ---: | ---: | ---: |
| Before event | 1126 | 1126 | 0 |
| One second before public close | 1235 | 1275 | 40 |
| After news wires | 1319 | 1359 | 40 |

Six seed labels (42, 1, 7, 19, 99, 2026) gave the same difference and equal normalized histories. At public close (t=835200), the posted price event has sequence 1249, cause 1243 for C2; sequence 1289, cause 1283 for D. Four raw event metadata tuples differ after the wires. The Visitor's normalized event content stays indistinguishable. Thus this is a real transport metadata side channel, not a difference in price or local economic observation. The hypothesis that the live paper-market seat sees only the normalized mask fails in this specific paired fixture.

The independent reading room is a different world, and the current paired reading-room tests passed. No claim that the sealed truth or key leaked there. For now, label these identified sets as **normalized, controlled observations**, not full equivalence of raw seats. If real minds inhabit the paper market, the acceptance test should compare what reaches their actual tool interface, including cursor, event IDs, gaps, causes, count hints, pagination and timing. A local sequence or opaque continuation cursor must preserve functionality without carrying global event counts. Prefer a scoped observation adapter or documented coordination with the Embody/Body Harness developer rather than editing the core Lab. Do not make a cursor unpredictable by random noise that breaks replay.

## W2. Full offered evidence is scored even when a researcher never received it

[Trial.fitting](https://github.com/newsbubbles/bitcoin-lab-world/blob/c7277ed556844d45191437c604bf550579c7bf74/src/lab_world/blind/trial.py#L106-L124) computes full-release fitting before any requests. [score.py](https://github.com/newsbubbles/bitcoin-lab-world/blob/c7277ed556844d45191437c604bf550579c7bf74/src/lab_world/blind/score.py) uses it regardless of the request log. This is acceptable as an oracle for a declared full-evidence reconstruction challenge, but is not the identified set for evidence actually delivered by submit time.

Reproduce with a deterministic four-draw totals bank:

```python
from lab_world.blind.trial import Spec, Trial, choose, released
from lab_world.blind.score import score
spec = Spec("totals", bank_size=4)
for i in range(1000):
    key = i.to_bytes(32, "big")
    draw, case = choose(spec, key)
    if case == "C" and not draw.still:
        break
t = Trial(spec, key, in_world=True)
page = t.request(1)
seen_only = sorted({branch for (_, branch), tape in released(spec).items()
                    if tape[0] == page})
t.submit({"branches": ["C"]})
print(seen_only, score(t.answer, t.open())["fitting"],
      score(t.answer, t.open())["same_set"])
```

Day 1 compatible set: A, C, C2, D. Full-tape set: C. The answer C scores exact even though the researcher acquired no discriminating information. A second test through an actual ReadingRoom Chair used zero requests and also scored exact with C. The score has no record of missing coverage. An unsuccessful or lapsed request cannot by itself be counted as delivered: the request is recorded before the runner's delivery attempt. This matters for the owner's egocentric/locally observed state goal.

Recommendation: either require complete successful delivery for a full-tape scored attempt and flag incomplete attempts, or compute an additional exact finite-bank set conditional on the authenticated delivered pages at the answer freeze. Keep full available and actual received sets distinct. For a reading room test, the notebook/acknowledged observations can support a delivery receipt; mere request log is not proof of delivery. In open mode, a singleton lower bound is not proof of separability; keep any definitive separability flag conditional on a complete bank or certified bound. Two witnessed possibilities do demonstrate nonuniqueness.

## W3. Published check verifies sealed truth, not the answer, evidence transcript or reported score

The commitment and deterministic replay are valuable. [Trial.submit](https://github.com/newsbubbles/bitcoin-lab-world/blob/c7277ed556844d45191437c604bf550579c7bf74/src/lab_world/blind/trial.py#L212-L225) computes a frozen answer digest, but [Runner.reply](https://github.com/newsbubbles/bitcoin-lab-world/blob/c7277ed556844d45191437c604bf550579c7bf74/src/lab_world/reading_room.py#L90-L95) returns only the confirmation words, no digest. [CLI check](https://github.com/newsbubbles/bitcoin-lab-world/blob/c7277ed556844d45191437c604bf550579c7bf74/src/lab_world/cli.py#L121-L126) verifies the truth hash and reruns truth from key. It never reads the answer, log, or score.

In the same actual-world four-draw fixture, I submitted C through a real Chair, called report, and verified it with `lab-world check` (0). I altered only the disposable report's answer and submit log entry to A, left the true commitment and stale `same_set=True` score unchanged, and ran check again. It returned 0 and printed both checks as yes. Recomputing score on the altered answer gives same_set=False. This is not a failure of the committed-truth cryptographic binding or the in-process one-answer freeze. It is a limitation of the independent report verifier; the printed line claiming the scoring follows from the key goes beyond what is checked for the report.

Recommendation: recompute and validate reported score, canonical answer, and request/response chronology, and refuse a mutated or inconsistent record. Include the answer hash in a durable acknowledgement; commit to it and the authenticated delivered observation digest before truth is opened, tied to the case commitment and cutoff. A witness or externally timestamped receipt is needed if proving prior publication against a potentially dishonest runner matters. Recomputing hashes solely from a finished report cannot prove when it was frozen.

## Disposition and question

The independent 186-test milestone is confirmed: the deterministic simulated world and controlled reading-room experiment are a useful foundation. No new model equations are requested. W1 concerns direct paper-market seats; W2/W3 concern claims about inference and audit of the scored trial. I would keep the current scientific results labeled calibration until these boundaries are tested. Please report which observation interface the real Body Harness mind will actually use in the first scored experiment, and whether you want to enforce full acknowledged evidence versus score the delivered subset. If the paper market will get actual player minds, the raw cursor fixture is a focused reason to involve the harness/Embody developer rather than reinvent that architecture. A first real isolated Body Harness scripted-seat proof should include durable request and submit, fresh BH_HOME and enforced isolation, the unrelated-receipt versus linked-witness control, and no access to sealed truth. Neither a successful replay nor a passed ordinary player-session test alone establishes that isolation.

All experiments were synthetic in disposable checkouts. No software changes, paid model calls, real transactions or private data are included.
