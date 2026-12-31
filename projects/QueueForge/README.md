# QueueForge

**Constraint-based campus interview scheduling, with a proof-of-optimality indicator.**

A placement coordinator has several rooms, interviewing panels, candidates and available time slots. A naive first-come scheduler can waste scarce slots or double-book people. QueueForge searches for the best feasible schedule and explains the remaining conflicts.

## Run
Open `index.html` in a modern browser. Everything runs locally; no services, accounts or packages are required. A synthetic placement day is preloaded. Edit the JSON, select **Optimize schedule**, then export the result as CSV.

```bash
node --test engine.test.cjs
```

## Design
- Hard constraints: candidate and panel cannot appear twice in one slot; a room hosts at most one interview per slot; each request can use only its allowed slots.
- Lexicographic objective: maximize assigned interviews, then maximize the sum of explicit workload priorities, then minimize summed slot indexes.
- Branch and bound uses a dynamic most-constrained-variable ordering and an optimistic remaining-capacity/priority bound. Rooms are interchangeable; the first free room is sufficient when all interviews occupy exactly one slot.
- A 75,000-node search budget prevents worst-case runaway execution. The result reports whether a full proof of optimality was completed.

## Sample result
| Requests | Assigned | Priority total | Search nodes |
|---:|---:|---:|---:|
| 11 | 10 | 37 | 45 |

The omitted request conflicts with a higher-priority request for the same panel and time slot; both rooms are used. The testing suite compares the optimizer to independent exhaustive enumeration on 60 seeded small instances.

## Input
`slots` and `rooms` are unique label arrays. Each interview contains `id`, `candidate`, `panel`, integer `priority` from 1 to 5, and `allowed` (a subset of the slot labels). All requests occupy one slot; slot labels are ordered chronologically by the operator.

## Limits
This is an educational optimization prototype, not an employment selection system. Priority represents scheduling constraints/workflow needs, not applicant merit. No applicant evaluation or sensitive information is used. The model does not represent variable-length interviews, room equipment, breaks or travel between locations. Search remains exponential in the worst case. Unscheduling reasons describe the returned schedule, not all possible schedules.

Files: `engine.js` (solver), `app.js` (UI/export), `engine.test.cjs` (checks).
