# Dither Protocol (Disp)

Kernel-verified foundation for Dither's protocol specification and multi-objective adversarial search, written in [Disp](https://github.com/libdither/disp).

The proposed [continuity constraint](../research/stack/continuity.md) asks what participants can still do after a series of decisions. The current scorers evaluate individual episodes. To test continuity, follow the same participants across a change, including those who stop sending requests, and check whether they can still obtain service or switch providers within their budgets.

## Layout

| File | Role |
|---|---|
| `prob.disp` | Bounded probability (`ProbAt`, `Prob` on `[0, SCALE]`), verified fixed-point arithmetic (`le_nat`, `add_nat`, `sub_nat`, `mul_nat`), and complement `compl_at`. |
| `dist.disp` | Spec-wise representation-independent `Dist(A)` + exact integer `Dist.brier`, `Dist.point`, `Dist.binary`, and concrete `ListDist(A)` / `Dist.of_list`. |
| `types.disp` | Wire and application boundary types: `VerifiedBlob`, `Confidence`, `WireWitness`, `WireEvent`, `Query`, `AppGoal`, `AppCard`, `VerifyLevel`, `Decision`, `WireMsg`. |
| `brain.disp` | Existential black-box node brain contract (`HandleBridge` with `escrow <= bid`, `WorldQueries`, `EffCount` with all 5 anti-Sybil axioms proved inside the record, `BrainCore` with `bid <= max_price`, and `NetworkBrain`). |
| `objective.disp` | `ResourceCaps`, `SimEvent`, `EvalEpisode`, and `ParetoObjectives` (`L_resource`, `L_predict`, `L_sybil`, `L_risk_x`, `L_staged`) for Disp's optimizer. |
| `protocol.test.disp` | Root test suite importing all five modules so Disp's kernel checks every `:` annotation and law proof alongside runtime tests. |

## Checking & Linting

With a sibling `../disp` checkout (or `DISP_DIR=/path/to/disp`):

```bash
./scripts/check-disp.sh
```
