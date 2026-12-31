# TrailLedger

**Trip data quality and privacy-aware reporting for sampled GPS logs.**

Travel-study teams can receive GPS sequences that contain missed samples, unreliable location estimates, timestamp errors or unrealistic transitions. TrailLedger audits the sequence, separates accepted and flagged legs, estimates the distance represented by accepted legs, and reports stationary intervals. It does not claim that a trip occurred or detect fraud.

## Run
Open `index.html` in a modern browser, adjust the quality thresholds and select **Audit trip**. The included demo is synthetic, with no personal location data. Export a redacted JSON report for downstream review.

```bash
node --test engine.test.cjs
```

## Method
- Haversine great-circle distance gives an approximate distance between consecutive samples.
- Elapsed time yields derived speed. A diagnostic conservative lower speed subtracts both reported accuracy radii from distance before dividing by elapsed time. Accuracy radii are estimates, not guaranteed bounds.
- Flag non-increasing timestamps, sampling gaps, inadequate accuracy and speeds over the configured threshold.
- Exclude flagged legs rather than silently interpolating a path. Detect a stationary interval only across consecutive accepted legs at or below 3 km/h for at least 60 seconds.
- Export relative sample indices, per-leg distances, durations and quality reasons. Exact timestamps and raw coordinates are omitted.

## Demo
13 synthetic samples produce 12 legs: 7 accepted, 5 flagged, approximately 0.445 km of accepted-leg distance and one 90-second stationary interval. Tests check Haversine including the antimeridian, duplicate time, threshold changes and redaction.

## Input format
```json
[
  {"t":"2026-01-01T09:00:00.000Z","lat":17,"lon":79,"accuracy_m":6},
  {"t":"2026-01-01T09:00:30.000Z","lat":17.001,"lon":79,"accuracy_m":6}
]
```

Input order is preserved to detect timestamp errors. The app accepts 2–1,000 samples. Time complexity is O(n) for analysis; the result uses O(n) space.

## Limitations
This is a heuristic quality audit, not a calibrated tracking device, map matcher, tamper-proof record or fraud classifier. The thresholds should be configured for the actual transport mode. Long gaps mean accepted distance may seriously underestimate total travel distance. Relative times and movement patterns are not fully anonymous. No raw locations are sent to a server, but users should handle data and exported reports responsibly.

Files: `engine.js` (geo calculations and audit), `app.js` (UI/export), `engine.test.cjs` (tests).
