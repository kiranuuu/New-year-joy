# Kiran Reddy | Engineering portfolio lab

**Practical prototypes for real-world problems.** This repository keeps my earlier frontend work while providing a home for independent, runnable engineering experiments. Each project has its own UI, algorithm module, tests and documentation.

## Featured projects

| Project | Problem | What the demo demonstrates |
|---|---|---|
| [**QueueForge**](projects/QueueForge/) | Constrained interview scheduling | 10 of 11 synthetic requests scheduled optimally; 60 seeded small cases compared with brute force |
| [**FaultAtlas**](projects/FaultAtlas/) | Make sense of distributed-service errors | 2 abnormal service windows and 4 cross-service trace leads in a synthetic incident |
| [**TrailLedger**](projects/TrailLedger/) | Audit GPS samples before using trip data | 5 flagged and 7 accepted legs; privacy-aware report without coordinates or absolute timestamps |
| [**CricDNA**](https://github.com/kiranuuu/CricDNA) | Video-first cricket coaching prototype | Browser pose estimation, phase candidates, and quality-control measures |
| [**Minimax Lab**](https://github.com/kiranuuu/tic-tac-toe-game) | Explainable adversarial search | 3 exact algorithms compared across 4,520 reachable nonterminal positions |

## Run the portfolio

```bash
git clone https://github.com/kiranuuu/New-year-joy.git
cd New-year-joy
python -m http.server 8000
```

Open **http://localhost:8000** for the portfolio hub and select a project. Each of the three lab apps also opens directly from its own `index.html`. No third-party packages or API keys are required. Use `py` on Windows or `python3` on systems where appropriate.

Run the deterministic tests with Node.js:

```bash
npm test
```

### Project structure
```text
projects/
  QueueForge/  # Exact constraint search and CSV scheduling output
  FaultAtlas/  # Robust anomaly detection and evidence-driven trace triage
  TrailLedger/ # GPS audit and relative-data export
index.html     # New portfolio hub
PROFILE_README.md  # Draft for the separate GitHub profile repository
project.html, protofolio.html  # Earlier work, preserved unchanged
```

The three lab projects use synthetic example data and are original AI-assisted prototypes. They are not production systems or evidence of business deployment. Their measured demo output and tests are included so the algorithms can be reproduced, inspected and extended.
