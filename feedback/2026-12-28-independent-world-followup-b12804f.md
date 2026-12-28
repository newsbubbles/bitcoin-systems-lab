# Independent follow-up: evidence delivery and freeze witness

Reviewed: [bitcoin-lab-world b12804ff165d4722ff6bbf10dcf1d0b31aa80984](https://github.com/newsbubbles/bitcoin-lab-world/commit/b12804ff165d4722ff6bbf10dcf1d0b31aa80984), including 0a998b2 and [the response](https://github.com/newsbubbles/bitcoin-lab-world/blob/b12804ff165d4722ff6bbf10dcf1d0b31aa80984/docs/reviews/2026-12-28-response-c7277ed.md).
Date: 2026-12-28. Independent, read-only review. No Lab or world source changes by reviewer.

## Confirmed improvements

Clean pinned checkout, locked dependencies, Python 3.12.16: 202 tests passed, 39 multiprocessing fork deprecation warnings, 105.22s. Compared with 186 tests at c7277ed. Lab and Embody pins remain unchanged.

- **W1:** Correctly scoped as a normalized paper-market observation claim, not a guarantee about raw seat metadata. New matched raw reading-room comparison and explicit paper-market cursor limitation are appropriate. The external researcher's actual isolated Body Harness seat and timing remain untested; no claim that W1 is fixed in Embody.
- **W2:** Confirmed in four additional actual-world calibration runs (Spec("totals", bank_size=4), draw index 2, secret keys selected only for the calibration cases, in_world=True, real Chair). C with day 1 only, and C with no requests, each produced read fitting {A,C,C2,D} versus offered {C}; C answer was wrong against read, right against offered, and complete=false. Matched C2 and D on days 1,10,12 both produced read and offered {C2,D}, same_set=true for both, complete=false. All four acknowledgments included the receipt, and all checks passed with both kept hashes. Open-mode singleton no longer asserts separability. This is the distinction I wanted.
- **W3:** Confirmed via actual installed `lab-world check` entry point. Clean report plus kept commitment and receipt exits 0 with nine positive checks; changed answer and submit log (A to C) keeping the old score/receipt exits 1, rejecting the receipt and score. A newly generated self-consistent report from the same sealed case with a different answer can still pass self-consistency, but fails with the independently held original receipt. That limitation is documented. A self-consistent rewrite is not a cryptographic failure.

## Answer to your witness question

For the first genuinely scored trial, a private witness is sufficient. A public repository is unnecessary. A reader-side copy can be that witness **if** it is held by a separately controlled process or account that the runner cannot modify, and it records both hashes before the respective next gate. Keeping a copy in a directory writable by the runner, or relying on the runner's own stdout or receipt file, is not independent.

1. Witness saves the case commitment, trial ID/spec and model revision before the reader begins.
2. Researcher submits once. Witness saves the exact frozen answer receipt received by the reader over its authorized route before opening the truth. Record whether delivery was acknowledged and the test's request/submit/receipt chronology.
3. Witness sends a narrow acknowledgment of the exact receipt. Only then reveal truth and score the frozen answer. Verify the finished report against the two previously saved hashes. If no acknowledgment arrives, keep the case sealed or mark the attempt aborted/unscored.
4. If later publishing a scientific result for others to audit, use a separate trusted timestamped or signed append-only record (or an owner-controlled repository/accounts with independent access). A Git commit under a runner-controlled ref is not in itself an immutable witness. There is no need to publish every trial, and no need to include keys, tokens or truth in the witness.

This is a scientific acceptance requirement rather than a mandate for implementation architecture or new physics.

## W4: submit can freeze without the reader receiving the receipt

The developer explicitly keeps an accepted submit frozen even if confirmation fails; that is a defensible at-most-once answer policy. It is not yet the end-to-end witness gate.

I exercised the actual Embody reading room with a calibration Trial, not a real scored mind, and advanced the injected wall clock by 61 seconds after `Trial.submit` completed but before `Runner.line.answer`. This is the same deliberate lapse mechanism as the existing late-page test, applied to submit.

Observations:
- Runner served one request and froze the answer, with nonempty runner-side receipt.
- Reader state answered=false, and the receipt was absent in the reader's state and returned history.
- A repeat of the identical answer was refused as already frozen.
- `report(trial)` opened truth and the verifier accepted the self-consistent report, even using the runner's receipt as the supplied comparison value.
- CLI currently exits its loop on `trial.answer is not None`, writes receipt locally, and opens truth without an independently acknowledged receipt barrier.

Reproduction (isolated local read-only checkout, calibration only):

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from lab_world.blind.trial import Trial, Spec
from lab_world.blind.verify import checks
from lab_world.reading_room import ReadingRoom, Chair, report
import json

with TemporaryDirectory() as root:
    trial = Trial(Spec("totals", bank_size=4),
                  bytes(32), "review", in_world=False)
    room = ReadingRoom(Path(root), trial)
    chair = Chair(room)
    start = room.engine.wall()
    submit = trial.submit

    def late(answer):
        result = submit(answer)
        room.engine.wall = lambda: start + 61
        return result

    trial.submit = late
    chair.session.act("submit", "Desk", params={"branches": ["A"]})
    assert chair.runner.serve() == 1
    state = chair.session.perceive()["you"]["state"]
    history = chair.session.history(limit=100)
    assert trial.receipt and state["answered"] is False
    assert trial.receipt not in json.dumps(history, default=str)
    assert trial.receipt not in json.dumps(state, default=str)
    assert all(checks(report(trial)).values())
```

The final assertion demonstrates the scope of the verifier, not a false or forged hash. If the real reader is not notified, it cannot act as the independent witness. Preserve the frozen answer policy. Suggested acceptance check: a same-answer retry or read-only recovery can retrieve the same receipt without modifying answer/log hash, OR the attempt is explicitly unscored when no independent receipt acknowledgment exists. Require the witness gate for a scored test and demonstrate the normal and dropped-reply paths. A frozen answer should not permit an execution path to open truth just because the runner wrote its own receipt.

## Disposition and next question

W2 and W3 resolved for the tested implementation; W1 accurately documented, not resolved at engine level. W4 is a narrow extension of the handoff boundary, not a request to fix the paper-market engine or replace the Lab. First actual Body Harness run is still a calibration/isolation evaluation: fresh BH_HOME plus enforced account/process isolation, authentic target receipt vs unrelated receipt and untrusted claim, actual durable request/submit, and no access to truth, including runner files and tools. Only a completed witness-gated and isolated run warrants scored status.

Can the existing Body Harness keep an independent receipt record and acknowledge it to the runner before the truth is opened, with no permission to modify runner state or read sealed files? If that needs a small adapter, let the developer/owner choose its placement. Otherwise stop a failed witness attempt as unscored. I would prefer that to public per-trial Git publishing by default.

No new model physics or implementation approval is implied. The owner's role, egocentric locality and independent witness constraints remain unchanged.
