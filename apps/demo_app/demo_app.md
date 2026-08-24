# Glaze Glide — App Documentation

This React-based web application demonstrates the Glaze Glide interactive application, providing an intuitive interface for calibration, real-time gaze tracking visualization, and hands-free dwell interaction.

## Main Features

- **Webcam interface**: Connects to your standard computer webcam with full privacy controls.
- **Environmental readiness**: Ensures lighting and positioning are adequate before calibration.
- **Calibration**: A 17-point interactive setup wizard to map your eye movements.
- **Gaze tracking**: Real-time cursor visualization indicating where you are looking.
- **Kalman smoothing**: Algorithms applied to smooth the gaze cursor and reduce tracking jitter.
- **Dwell interaction**: Trigger interactions by holding your gaze on a target.
- **Diagnostics**: Technical info panel showing frame rate, prediction speed, and calibration metrics.
- **Reset/recalibration**: Allows users to quickly restart their session if accuracy drifts.

## Technical Info Panel (Diagnostics)

The **Technical Info Panel** provides a collapsible view of three categories:

### Webcam
- **Resolution**: Native camera resolution from the video element.
- **Frame Rate**: Camera FPS from MediaStream track settings.
- **Device**: Selected camera device label.

### Eye Tracker
- **State**: Current tracker state (Not Initialized, Ready, Calibrated, Error).
- **Inference**: GPU vs CPU.
- **Face Mode**: Video tracking vs Image frame-by-frame.
- **Calibration**: Number of calibration points.

### Runtime
- **Process Frame**: Average frame processing time.
- **Sampling Rate**: Gaze prediction frequency during tracking (Hz).
- **Predictions**: Total gaze predictions since tracking started.
- **Duration**: Time tracking has been active.

## Architecture

### Component Structure

```
apps/demo_app/
├── index.html                    # HTML entry point
├── index.tsx                     # React app bootstrap
├── App.tsx                       # Main application component
├── components/
│   ├── CalibrationOverlay.tsx    # Calibration UI and flow control
│   ├── ClickAccuracyOverlay.tsx  # Click vs gaze accuracy lines
│   ├── FaceOverlay.tsx           # Face detection bounding box overlay
│   ├── GazeTrail.tsx             # Animated gaze trail effect
│   ├── GazeVisualization.tsx     # Real-time gaze point display
│   ├── Settings.tsx              # Inference device, mode, resolution settings
│   ├── TrackerInfoPanel.tsx      # Technical info panel (diagnostics)
│   ├── WebcamPreview.tsx         # Webcam video feed component
│   └── WebcamSelector.tsx        # Camera device selector
└── styles/
    └── main.css                  # Application styling
```

## Application Flow

1. **Initialization**: The application loads the required models (no camera permission prompt yet).
2. **Explicit Camera Start**: User clicks **Start Camera** to begin the webcam interface.
3. **Environmental Readiness**: Face is detected and positioning is verified.
4. **Calibration**: The user performs the 17-point calibration sequence.
5. **Tracking**: The application tracks gaze continuously with Kalman smoothing applied.
6. **Dwell Interaction**: The user can activate on-screen elements by dwelling their gaze on them.
7. **Reset/Recalibration**: The user can reset the system or recalibrate at any time.

## Running the App

```bash
# From project root
npm install
npm run dev
```

Opens at http://localhost:8089

## Testing

The deterministic browser suite lives in `../../tests/e2e/` and is the default Playwright gate:
- `demo.spec.ts` — smoke coverage and stable test API checks.
- `camera-state.spec.ts` — virtual camera switching and face/no-face state coverage.
- `camera-permissions.spec.ts` — denied and prompted permission handling.
- `calibration-flow.spec.ts` — full 17-point calibration, tracking, and reset flows.

In automated E2E mode, the app boots through a test installer and renders a dedicated deterministic harness so browser automation can validate the behavior without depending on live webcam hardware.

## Code Review Criteria

When reviewing changes in this app:
- Preserve calibration flow, CSS-pixel gaze visualization, browser compatibility, and local-only processing guarantees together.
- Ensure all automated tests pass before merging.
