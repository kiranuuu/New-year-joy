# FaultAtlas

**Explainable, browser-local microservice anomaly triage.**

When several services start failing, the greatest alert count does not necessarily reveal the origin. FaultAtlas compares observed one-minute service metrics with a user-selected baseline, then groups affected traces to expose investigation leads.

## Run
Open `index.html` in your browser, select **Find anomalies**, inspect the alert windows and expand trace evidence. The preloaded sample is synthetic; no API keys or dependencies.

```bash
node --test engine.test.cjs
```

## Method
1. Validate JSON Lines and UTC timestamps. Group events by service and UTC minute.
2. Compute each window's error fraction and median latency. Ignore windows with fewer than four records.
3. Require at least four usable baseline windows per service. Estimate the median and median absolute deviation (MAD), with explicit minimum-scale floors to avoid division by zero.
4. Flag positive deviations with robust standardized score at least 3.5, plus a minimum effect size. Rank by the largest qualifying score.
5. Group monitoring entries by trace ID; for affected cross-service traces containing errors, surface the earliest recorded error and chronological log events as a hypothesis to investigate.

## Reproducible demo
162 synthetic events covering three services report two alert windows during the simulated incident and four cross-service trace leads. In this fixture, inventory errors precede checkout errors. The tests check a healthy period, insufficient baseline, sparse buckets, malformed input and input-order invariance alongside the incident.

## Schema
One object per line, e.g.:

```json
{"ts":"2026-01-01T10:07:00.000Z","service":"inventory","trace_id":"T-7-0","level":"ERROR","duration_ms":410,"message":"Inventory reservation timed out"}
```

Supply a whole UTC-minute cutoff separating baseline and monitoring windows. The baseline is operator-selected and should represent healthy behavior.

## Limitations
This is statistical detection, not a trained ML classifier or proof of causality. A robust score is an investigative ranking, not a probability. The local app supports at most 2,000 log records and skips sparse windows; changing workloads can cause false alerts or missed incidents. Trace ordering is vulnerable to clock skew and incomplete instrumentation. Never use confidential production logs without permission and redaction.

Files: `engine.js` (parser, baseline and trace analysis), `app.js` (UI), `engine.test.cjs` (tests).
