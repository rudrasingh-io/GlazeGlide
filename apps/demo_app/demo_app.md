# Glaze Glide — Demo App Documentation

This React 18 + TypeScript application showcases the Glaze Glide eye-tracking pipeline: explicit camera consent, environmental readiness validation, 17-point calibration, real-time gaze visualization, 2D Kalman smoothing, dwell-based hands-free interaction, and live diagnostics.

## Main Features

- **Opt-in Webcam Interface**: Camera stays off on page load until the user explicitly clicks **Start Camera**.
- **Environmental Readiness Gate**: Validates active stream dimensions, face confidence ($\ge 0.5$), centered face framing (25%–75% bounds), and normalized head pose ($\le 0.25\text{ rad}$ yaw/pitch) prior to calibration.
- **17-Point Calibration Overlay**: Interactive full-screen calibration wizard collecting multi-sample eye crops across corners, edges, center, and intermediate grid points.
- **Real-Time Gaze Visualization**: Live raw gaze indicator, optional animated gaze trail (lazy-loaded), face bounding-box overlay, and click-vs-gaze accuracy lines.
- **Kalman Smoothing & Dwell Interaction**: `KalmanFilter2D` stabilizes gaze predictions while `DwellManager` tracks continuous visual attention (`1000 ms` dwell duration, `200 ms` grace period, `40 px` tolerance) to activate on-screen targets hands-free.
- **Diagnostics & Settings**: Collapsible controls for GPU/WebGL vs. CPU/WASM inference, VIDEO vs. IMAGE mode, max camera resolution (VGA to 4K), live eye-crop canvases, sampling rate (Hz), and frame processing latency (ms).

## Technical Info Panel (Diagnostics)

The collapsible **Diagnostics** section displays live telemetry:

- **Tracker State**: `uninitialized`, `ready`, `calibrated`, or `error`
- **Active Delegate / Face Mode**: `GPU` vs `CPU`, `VIDEO` vs `IMAGE`
- **Webcam Resolution & FPS**: Native video dimensions and track frame rate
- **Process Frame & Sampling Rate**: Rolling average frame latency (ms) and prediction frequency (Hz)
- **Regression Input**: Raw and processed left/right eye crop canvases

## Architecture

```text
apps/demo_app/
├── index.html                        # HTML entry point
├── index.tsx                         # React bootstrap (and E2E mode installer)
├── App.tsx                           # Main state machine, video/tracking loops & layout
├── components/
│   ├── CalibrationOverlay.tsx        # 17-point calibration UI & sample capture
│   ├── ClickAccuracyOverlay.tsx      # Click vs. gaze error measurement lines
│   ├── DeviceWarningBanner.tsx       # Mobile/touch compatibility banner
│   ├── DevToolbar.tsx                # Developer calibration/debug controls
│   ├── EnvironmentalReadiness.tsx    # Pre-calibration readiness checklist card
│   ├── FaceOverlay.tsx               # Face bounding-box & keypoint overlay
│   ├── GazeInteraction.tsx           # Kalman-smoothed cursor & dwell target UI
│   ├── GazeTrail.tsx                 # Lazy-loaded animated gaze trail
│   ├── GazeVisualization.tsx         # Real-time raw gaze dot
│   ├── Settings.tsx                  # Delegate, mode & resolution selectors
│   ├── TrackerInfoPanel.tsx          # Collapsible technical diagnostics panel
│   ├── WebcamPreview.tsx             # MediaStream video preview & frozen frame canvas
│   └── WebcamSelector.tsx            # Camera device switcher
├── utils/
│   ├── DwellManager.ts               # Dwell progress, grace period & tolerance logic
│   ├── KalmanFilter.ts               # 1D & 2D Kalman smoothing filters
│   └── environmentalReadiness.ts     # Face centering & head-pose readiness evaluator
├── testing/
│   ├── DemoE2EStaticHarness.tsx      # Deterministic UI harness for Playwright E2E
│   ├── DemoE2ETracker.ts             # Synthetic face/gaze tracker for E2E
│   ├── e2eConfig.ts                  # URL-driven E2E test configuration
│   └── installRealCameraTestMode.ts  # Virtual camera MediaStream bridge
└── styles/
    ├── main.css                      # Application styling & CSS variables
    └── dev-toolbar.css               # Developer toolbar styling
```

## Application Flow

1. **Initialization**: `WebcamETLight` loads MediaPipe Face Landmarker without requesting camera permissions.
2. **Explicit Camera Start**: User clicks **Start Camera**, triggering `getUserMedia` and preview streaming.
3. **Environmental Readiness**: Face detection runs continuously; `evaluateEnvironmentalReadiness()` checks camera framing and head orientation.
4. **Calibration**: User completes the 17-point calibration sequence (`tracker.calibrate(samples)`).
5. **Tracking & Dwell Interaction**: `predictWithDetection()` produces CSS-pixel gaze coordinates, smoothed by `KalmanFilter2D` and evaluated by `DwellManager` for hands-free target activation.
6. **Reset / Recalibration**: Users can toggle tracking, recalibrate, or reset state at any time.

## Running & Testing

```bash
npm install
npm run dev          # Starts webpack-dev-server at http://localhost:8089
npm run test:e2e     # Runs 22 deterministic Playwright E2E tests
npm run test:css     # Runs 7 CSS rendering verification tests
```

In automated E2E mode (`PW_TEST=1`), the app boots with `@realeye-io/realtesting-camera` virtual camera streams and `DemoE2ETracker` so browser automation validates calibration, permissions, face-loss recovery, and UI state deterministically without physical webcam hardware.
