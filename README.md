# Glaze Glide

**A privacy-first, zero-hardware browser eye-tracking and hands-free dwell-interaction system built with TypeScript, React 18, MediaPipe Face Landmarker, custom Ridge Regression, and 2D Kalman Filtering.**

![Glaze Glide Workspace](public/screenshots/demo-intro.webp)

> **Live Demo (GitHub Pages):** https://rudrasingh-io.github.io/GlazeGlide/ *(requires a desktop browser with webcam access)*

---

## Why I Built This

Standard eye-tracking solutions require specialized infrared hardware or send sensitive webcam video to external servers. **Glaze Glide** turns any standard laptop or USB webcam into a hands-free interaction interface that runs **100% locally in the browser**—preserving user privacy while keeping frame latency low (~2–3 ms per frame in E2E benchmarks).

Built on top of the open-source `@realeye-io/webcam-eyetracker-light-open` computer-vision & regression core, this repository showcases my end-to-end engineering work on **pre-calibration readiness gating, Kalman signal smoothing, dwell-based interaction state machines, UI/UX engineering, and cross-platform CI/automated testing**.

---

## Key Contributions & Engineering Highlights

### 1. Environmental Readiness Gate (`apps/demo_app/utils/environmentalReadiness.ts`, `EnvironmentalReadiness.tsx`)
- **Problem**: Users often waste time completing a 17-point calibration while off-center or tilted away from the camera, yielding poor gaze accuracy.
- **Solution**: Engineered a pre-calibration readiness evaluator that validates active video dimensions, MediaPipe face confidence ($\ge 0.5$), centered bounding-box alignment (`25%–75%` frame bounds), and head-pose yaw/pitch tolerances ($\le 0.25\text{ rad}$) with $\pm\pi/2$ matrix-angle normalization—blocking calibration with clear corrective prompts until conditions are optimal.

### 2. 2D Kalman Smoothing (`apps/demo_app/utils/KalmanFilter.ts`)
- **Problem**: Frame-by-frame webcam gaze predictions exhibit high-frequency jitter that makes small UI targets hard to select.
- **Solution**: Implemented decoupled 1D/2D Kalman filters ($q = 0.05$, $r = 10$, $p = 1$) to attenuate measurement noise while preserving responsiveness during intentional eye saccades.

### 3. Dwell-Based Gaze Interaction Engine (`apps/demo_app/utils/DwellManager.ts`, `GazeInteraction.tsx`)
- **Problem**: Naive hit-testing breaks on eye blinks, micro-saccades, and inactive browser tab spikes.
- **Solution**: Built a deterministic dwell state machine featuring:
  - `1000 ms` dwell activation threshold with live progress feedback
  - `40 px` spatial tolerance around target bounds
  - `200 ms` grace period so brief blinks or micro-saccades do not wipe dwell progress
  - `500 ms` sustained-face-loss reset and `dt` clamping (`> 100 ms` capped to `16 ms`) against tab-switch timer spikes
  - Verified with **13 dedicated unit tests** in [tests/unit/gaze-interaction.test.ts](tests/unit/gaze-interaction.test.ts).

### 4. Workspace UI/UX & Diagnostics (`apps/demo_app/App.tsx`, `styles/main.css`)
- Designed the Glaze Glide workspace with explicit opt-in camera permissions, live status strip (`Camera`, `Face`, `Calibration`, `Tracking`), collapsible **Settings** (WebGL GPU vs. WASM CPU, VIDEO vs. IMAGE mode, VGA–4K resolution), **Diagnostics** (sampling rate Hz, frame processing latency, raw/processed eye-crop canvases), and click-vs-gaze error lines.
- Refined visual accessibility (WCAG-compliant status hint contrast, conditional telemetry pill rendering, and non-overlapping right-rail placement for the gaze target and dwell status card).

### 5. Cross-Platform Testing & GitHub Pages CI
- Fixed Windows/POSIX compatibility in [playwright.config.ts](playwright.config.ts) and [package.json](package.json) (`test:screenshot` with `sharp` WebP generation) and configured dynamic `REPO_BASE_PATH` deployment in [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml).

---

## Visual Walkthrough (Glaze Glide UI)

| 1. Privacy-First Start & Readiness Check | 2. Environmental Readiness Passed |
| :---: | :---: |
| ![Initial Workspace](public/screenshots/demo-intro.webp) | ![Ready for Calibration](public/screenshots/demo-ready.webp) |

| 3. 17-Point Interactive Calibration | 4. Live Gaze Tracking & Dwell Target |
| :---: | :---: |
| ![Calibration In Progress](public/screenshots/demo-calibration-mid.webp) | ![Tracking & Dwell Interaction](public/screenshots/demo-tracking.webp) |

<details>
<summary><strong>5. Expanded Settings & Diagnostics Panel (click to expand)</strong></summary>

![Settings and Diagnostics Open](public/screenshots/demo-tracking-panel.webp)

</details>

---

## System Architecture & Pipeline

```text
Webcam MediaStream (opt-in browser permission)
   │
   ▼
MediaPipe Face Landmarker (478 3D landmarks · 22 gaze blendshapes · 6-DoF head pose)
   │
   ▼
Environmental Readiness Gate (confidence ≥ 0.5 · centered box · yaw/pitch ≤ 0.25 rad)
   │
   ▼
17-Point Calibration + ±1px Spatial Augmentation (9× synthetic samples/frame)
   │
   ▼
Custom Ridge Regression (1,659 features → Float64Array LU solver, λ = 1e-5)
   │
   ▼
2D Kalman Filter (noise suppression)
   │
   ▼
Dwell State Machine (1000 ms dwell · 200 ms grace · 40 px tolerance → Activation)
```

### Feature Vector Composition (`1,659` dimensions)

| Feature Group | Count | Details |
| --- | ---: | --- |
| Normalized facial landmarks | 30 | 15 key landmarks $(x, y)$ normalized to face bounding box |
| Gaze & facial blendshapes | 22 | Eye look direction, blink, squint, wide, brow, cheek, nose |
| Head pose | 6 | Yaw, pitch, roll, and 3D translation $(x, y, z)$ |
| Dual eye image patches | 1,600 | Left + right grayscale z-score normalized $40 \times 20$ crops |
| Bias intercept | 1 | Constant `1.0` |
| **Total** | **1,659** | Computed in `lib/features/FeatureExtractor.ts` |

---

## Repository Structure

```text
GlazeGlide/
├── lib/                          # Core TypeScript eye-tracking engine
│   ├── WebcamETLight.ts          # Tracker lifecycle, calibration, head-pose compensation & prediction
│   ├── calibration/              # 17-point calibration grid generator & screen coordinate mapping
│   ├── face/                     # MediaPipe Face Landmarker & BlazeFace adapters
│   ├── features/                 # 1,659-dim feature extraction, eye-crop extraction & ±1px/±2px augmentation
│   └── math/                     # From-scratch Ridge Regression & Float64Array LU decomposition solver
├── apps/demo_app/                # React 18 + TypeScript workspace application
│   ├── App.tsx                   # State orchestration, camera/tracking loops & accuracy telemetry
│   ├── components/               # EnvironmentalReadiness, GazeInteraction, CalibrationOverlay, Diagnostics, etc.
│   ├── utils/                    # KalmanFilter2D, DwellManager, environmentalReadiness
│   └── testing/                  # Deterministic virtual-camera E2E harness
├── tests/
│   ├── unit/                     # 67 Vitest unit tests (matrix math, features, calibration, Kalman & dwell)
│   └── e2e/                      # 22 Playwright E2E tests + 7 CSS rendering tests + screenshot generator
├── scripts/                      # MediaPipe model downloader & Playwright screenshot scripts
└── .github/workflows/            # GitHub Pages automated build & deploy workflow
```

---

## Tech Stack & Skills Demonstrated

- **Languages & Frameworks**: TypeScript (strict mode), React 18, HTML5 Canvas, CSS3 Custom Properties
- **Computer Vision & Signal Processing**: `@mediapipe/tasks-vision` (Face Landmarker & BlazeFace), 2D Kalman Filtering, Z-score Image Normalization
- **Machine Learning & Linear Algebra**: From-scratch L2-Regularized Ridge Regression & `Float64Array` LU Solver (zero external eye-tracking libraries)
- **Build & Code Quality**: Webpack 5, `tsc`, ESLint 9 (`typescript-eslint`)
- **Automated Testing & CI**: Vitest (`67` unit tests), Playwright + `@realeye-io/realtesting-camera` (`22` E2E + `7` CSS tests), GitHub Actions

---

## Quick Start

```bash
git clone https://github.com/rudrasingh-io/GlazeGlide.git
cd GlazeGlide
npm install
npm run dev
```

Open **http://localhost:8089**, click **Start Camera**, verify all checks pass in **Environmental Readiness**, complete the **17-point calibration**, and look at the **Gaze Target** card to trigger hands-free dwell activation.

> **Optional Offline / Self-Hosted Models**: By default, MediaPipe WASM and model assets load from CDN for zero-setup usage. Run `npm run download-models` to fetch them locally into `public/models/` and pass `modelPath`/`wasmPath` in `WebcamETLightConfig` (see [public/models/README.md](public/models/README.md)).

### Verification Commands

```bash
npm run typecheck        # Strict TypeScript check (tsc --noEmit)
npm run lint             # ESLint across lib/, apps/, and tests/
npm test                 # Runs all 67 unit + 22 E2E + 7 CSS tests
npm run test:screenshot  # Regenerates WebP workflow screenshots in public/screenshots/
npm run build            # Compiles library (dist/lib) and demo bundle (dist/demo)
```

---

## Documentation Index

- [apps/demo_app/demo_app.md](apps/demo_app/demo_app.md) — Demo application architecture & diagnostics guide
- [USER_MANUAL.md](USER_MANUAL.md) — Step-by-step end-user guide & FAQ
- [SECURITY.md](SECURITY.md) — Local processing & privacy architecture
- [CONTRIBUTING.md](CONTRIBUTING.md) — Development standards & testing requirements
- [CHANGELOG.md](CHANGELOG.md) — Release history

---

## Attribution & License

Glaze Glide builds upon the open-source [`@realeye-io/webcam-eyetracker-light-open`](https://github.com/RealEye-io/webcam-eyetracker-light-open) core library (Copyright © 2025–2026 RealEye sp. z o.o.).

Dual-licensed under:
1. **GNU AGPL v3 or later** — [LICENSE-AGPL.md](LICENSE-AGPL.md)
2. **Commercial license** — [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)

Third-party dependency and MediaPipe model attributions are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
