# Glaze Glide

**Real-time, privacy-first browser webcam eye-tracking and hands-free dwell interaction — built with TypeScript, React, MediaPipe Face Landmarker, custom Ridge Regression, and 2D Kalman Filtering.**

![Glaze Glide Workspace](public/screenshots/demo-intro.webp)

---

## Overview

**Glaze Glide** enables hands-free screen interaction using only a standard webcam—no infrared eye-tracking hardware, no native installs, and no server-side video processing. Every video frame, facial landmark extraction, calibration fit, and gaze prediction runs **100% locally in the browser**.

Built on top of the open-source [`@realeye-io/webcam-eyetracker-light-open`](https://github.com/RealEye-io/webcam-eyetracker-light-open) core engine, Glaze Glide adds an **Environmental Readiness gate**, **2D Kalman gaze smoothing**, a **dwell-based hands-free activation engine**, and a **diagnostic workspace UI** with automated unit, E2E, and CSS verification.

---

## Key Features

- **100% Client-Side Computer Vision**: Face detection and 478-point 3D facial mesh + iris tracking via `@mediapipe/tasks-vision` (WebGL GPU or WASM CPU inference, with BlazeFace fallback).
- **Environmental Readiness Gate**: Pre-calibration safety check verifying active camera dimensions, face detection confidence ($\ge 0.5$), centered framing (25%–75% viewport bounds), and normalized head-pose orientation ($\le 0.25\text{ rad}$ yaw/pitch).
- **17-Point Calibration Grid**: Interactive calibration sequence across corners, edges, center, and intermediate regions with $\pm 1\text{px}$ spatial augmentation ($9\times$ synthetic samples per frame).
- **From-Scratch Ridge Regression**: Custom typed-array LU-decomposition Ridge Regression ($\lambda = 10^{-5}$) in TypeScript over a **1,659-dimensional** feature vector with head-pose compensation.
- **2D Kalman Smoothing**: Decoupled horizontal/vertical Kalman filters ($q = 0.05$, $r = 10$, $p = 1$) to stabilize cursor jitter without sacrificing saccade responsiveness.
- **Dwell Interaction Engine**: Hands-free click activation with a `1000 ms` dwell timer, `40 px` target tolerance, `200 ms` blink/micro-saccade grace period, and `500 ms` sustained-face-loss reset.
- **Real-Time Diagnostics & Accuracy Tools**: Live eye-crop previews, FPS / processing latency telemetry, sampling rate (Hz), and click-vs-gaze error measurement overlays.

---

## How It Works

```text
Webcam Stream (MediaStream API)
   │
   ▼
MediaPipe Face Landmarker (478 3D landmarks + 22 blendshapes + head pose)
   │
   ▼
Environmental Readiness Gate (confidence ≥ 0.5, centered box, head pose ≤ 0.25 rad)
   │
   ▼
17-Point Calibration + ±1px Eye-Crop Augmentation (9× samples)
   │
   ▼
Custom Ridge Regression (1,659 features → CSS-pixel X/Y via LU decomposition)
   │
   ▼
2D Kalman Filter (noise suppression)
   │
   ▼
Dwell State Machine (1000 ms dwell, 200 ms grace, 40 px tolerance → Target Activation)
```

### Feature Vector Breakdown (`1,659` features)

| Component | Dimensions | Description |
| --- | ---: | --- |
| Normalized facial landmarks | 30 | 15 key landmarks $(x, y)$ normalized relative to face bounding box |
| Gaze & facial blendshapes | 22 | Eye look direction, blink, squint, wideness, brow, cheek, nose |
| Head pose | 6 | Yaw, pitch, roll, and 3D translation $(x, y, z)$ |
| Dual eye image crops | 1,600 | Left + right grayscale z-score normalized $40 \times 20$ eye patches |
| Bias intercept | 1 | Constant `1.0` term |
| **Total** | **1,659** | Combined feature vector (`lib/features/FeatureExtractor.ts`) |

---

## Project Journey & Engineering Highlights

This project evolved from a webcam accessibility prototype into a tested, modular TypeScript library and React application:

1. **Core Eye-Tracking Engine (`lib/`)**: Implemented linear algebra primitives (`matrix.ts`, `matrix-optimized.ts`) using `Float64Array` LU decomposition rather than relying on external eye-tracking wrappers like WebGazer.
2. **Environmental Readiness (`apps/demo_app/utils/environmentalReadiness.ts`)**: Added deterministic pre-flight checks with angle normalization ($\pm \pi/2$ wrapping) so users get actionable positioning feedback before investing time in calibration.
3. **Stable Gaze Interaction (`KalmanFilter.ts`, `DwellManager.ts`, `GazeInteraction.tsx`)**: Solved raw gaze jitter and accidental dwell resets caused by blinks or brief tracking drops using a 2D Kalman filter and a time-bounded grace-period state machine (verified by 13 dedicated unit tests).
4. **Workspace UX & Diagnostics (`apps/demo_app/App.tsx`)**: Built an explicit-consent camera flow, live status strip, collapsible settings/diagnostics sidebars, eye-crop visualizers, and click-accuracy error lines.
5. **Deterministic Testing Architecture (`tests/`)**: Integrated `@realeye-io/realtesting-camera` virtual cameras in Playwright so all 22 E2E scenarios and 7 CSS checks run deterministically in CI without physical webcam hardware.

---

## Screenshots

| Ready & Environmental Check | 17-Point Calibration |
| :---: | :---: |
| ![Ready State](public/screenshots/demo-ready.webp) | ![Calibration Flow](public/screenshots/demo-calibration-mid.webp) |

| Active Gaze Tracking | Diagnostics & Telemetry Panel |
| :---: | :---: |
| ![Tracking Active](public/screenshots/demo-tracking.webp) | ![Diagnostics Panel](public/screenshots/demo-tracking-panel.webp) |

---

## Architecture

```text
GlazeGlide/
├── lib/                          # Core TypeScript eye-tracking library
│   ├── WebcamETLight.ts          # Main tracker orchestration, calibration & prediction
│   ├── types.ts                  # Public types, errors, and blendshape interfaces
│   ├── calibration/              # 17-point calibration grid & coordinate helpers
│   ├── face/                     # MediaPipe Face Landmarker & BlazeFace adapters
│   ├── features/                 # 1,659-dim feature extraction, eye crops & augmentation
│   └── math/                     # Custom Ridge Regression & Float64Array LU solver
├── apps/demo_app/                # React 18 + TypeScript interactive workspace
│   ├── App.tsx                   # Application lifecycle, state & telemetry loops
│   ├── components/               # CalibrationOverlay, EnvironmentalReadiness, GazeInteraction, etc.
│   ├── utils/                    # KalmanFilter2D, DwellManager, environmentalReadiness
│   └── testing/                  # Deterministic E2E harness & virtual camera bridge
├── tests/
│   ├── unit/                     # Vitest suites (matrix math, features, calibration, dwell/Kalman)
│   └── e2e/                      # Playwright suites (demo E2E + CSS rendering)
├── scripts/                      # Model downloader & screenshot capture automation
└── .github/workflows/            # GitHub Pages automated build & deployment
```

See [apps/demo_app/demo_app.md](apps/demo_app/demo_app.md) for demo-specific architecture and [USER_MANUAL.md](USER_MANUAL.md) for end-user instructions.

---

## Tech Stack

- **Frontend**: React 18, TypeScript (strict mode), CSS3 custom properties
- **Computer Vision**: `@mediapipe/tasks-vision` (Face Landmarker + BlazeFace)
- **Math & ML**: Custom TypeScript Ridge Regression + LU Solver (`Float64Array`), 2D Kalman Filter
- **Build & Tooling**: Webpack 5, `tsc`, ESLint 9 (`typescript-eslint`)
- **Testing**: Vitest (67 unit tests), Playwright + `@realeye-io/realtesting-camera` (22 E2E + 7 CSS tests)

---

## Getting Started

### Prerequisites

- **Node.js** $\ge 18.0.0$
- **npm** $\ge 7$
- A modern desktop browser with WebGL and webcam (`MediaStream`) support (Chrome, Edge, Firefox, Safari)

### Run Locally

```bash
git clone https://github.com/2007-RPS/GlazeGlide.git
cd GlazeGlide
npm install
npm run dev
```

Open **http://localhost:8089** in your browser, click **Start Camera**, verify **Environmental Readiness**, complete the **17-point calibration**, and test **Dwell Interaction** on the gaze target.

> **Optional — Self-Host MediaPipe Models Locally:**  
> By default, MediaPipe models and WASM assets load from CDN for zero-setup usage. To download models into `public/models/` for offline or self-hosted deployments, run:
> ```bash
> npm run download-models
> ```
> Then pass `modelPath` and `wasmPath` in `WebcamETLightConfig`. See [public/models/README.md](public/models/README.md) for details.

---

## Verification & Scripts

```bash
npm run typecheck     # Strict TypeScript check (tsc --noEmit)
npm run lint          # ESLint across lib/, apps/, and tests/
npm run test:unit     # 67 Vitest unit tests
npm run test:e2e      # 22 Playwright E2E tests (virtual camera harness)
npm run test:css      # 7 Playwright CSS rendering tests
npm test              # Runs unit + E2E + CSS suites sequentially
npm run build         # Builds library (dist/lib) and production demo (dist/demo)
```

---

## Known Limitations

- **Lighting**: Even front lighting is required; strong backlighting or low light degrades landmark confidence.
- **Head Stability**: Head-pose compensation handles moderate movement, but large posture shifts after calibration may require recalibration.
- **Desktop-First**: Optimized for fixed laptop/desktop webcams; handheld mobile devices experience continuous camera motion.

---

## Attribution & License

Glaze Glide builds upon [`@realeye-io/webcam-eyetracker-light-open`](https://github.com/RealEye-io/webcam-eyetracker-light-open) (Copyright © 2025-2026 RealEye sp. z o.o.).

This repository is available under dual licensing:
1. **GNU AGPL v3 or later** — see [LICENSE-AGPL.md](LICENSE-AGPL.md)
2. **Commercial license** — see [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)

Third-party notices (including MediaPipe Apache-2.0 model and WASM runtime attributions) are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
