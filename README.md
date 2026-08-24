# Glaze Glide

A webcam-based eye-tracking and gaze-interaction application designed for hands-free computer interaction.

## Overview

Glaze Glide is an interactive application that enables hands-free screen interaction using only a standard webcam. By tracking your eye movements and interpreting your gaze, it allows you to control interfaces without a mouse or keyboard. The application processes video locally on your device to ensure privacy and low latency.

## MVP Features

- **Webcam eye tracking**: Uses your standard computer camera to track your eyes.
- **Environmental readiness**: Checks lighting and camera conditions before starting.
- **Face positioning checks**: Ensures you are positioned correctly in the frame.
- **17-point calibration**: An interactive grid to train the system to your specific eye movements.
- **Real-time gaze tracking**: Continuous on-screen visualization of where you are looking.
- **Kalman smoothing**: Stabilizes the gaze cursor to reduce jitter.
- **Dwell-based interaction**: Hold your gaze on an element to trigger actions.
- **Gaze activation**: Triggers interactions based purely on continuous visual attention.
- **Local/on-device processing**: All image processing happens in your browser—no video is sent to the cloud.
- **Reset**: Quickly clear session data to start fresh.
- **Recalibration**: Update your calibration anytime if tracking accuracy drifts.
- **Diagnostics**: Technical info panel providing live performance and tracker metrics.

## How It Works

Camera
 ↓
Environmental Readiness
 ↓
17-Point Calibration
 ↓
Gaze Tracking
 ↓
Kalman Smoothing
 ↓
Dwell Interaction
 ↓
Activation

## Getting Started

To run the application locally on your machine, clone the repository and run the following commands:

```bash
npm install
npm run dev
```

The application will launch in your default web browser (typically at http://localhost:8089).

## Camera Setup

Glaze Glide requires access to your webcam. When you start the application, your browser will prompt you to grant camera permissions. You must allow this access for the eye tracking to work. The video feed is processed entirely within your browser and is never transmitted over the network.

## Calibration

To ensure accurate tracking, the system requires a calibration phase:
1. Ensure your face is centered and clearly visible in the preview.
2. Follow the on-screen instructions to look at and activate 17 calibration targets that appear sequentially across your screen.
3. Keep your head relatively still and follow the points using your eyes.
4. Once all 17 points are collected, the system will apply the calibration and begin tracking your gaze.

## Gaze Interaction

Once calibrated, a visual indicator (gaze cursor) will show where you are looking on the screen. To interact with an element:
1. Look directly at the target element.
2. Hold your gaze steadily on the target.
3. A dwell timer will visually fill. Once full, the interaction activates—just like a mouse click.

## Testing

To run the project tests and verification, use the following commands:

```bash
npm run typecheck
npm run test:unit
npm run test:e2e
npm run test:css
npm run build
```

## Known Limitations

- **Lighting**: Requires a reasonably well-lit environment. Extreme backlight or darkness degrades face tracking.
- **Stability**: The system assumes you keep your head relatively still after calibration. Significant changes in posture may require recalibration.
- **Hardware**: Designed and optimized for desktop/laptop browsers with fixed webcams. Mobile devices held in hand are not currently recommended due to device movement.
- **Browser Compatibility**: Requires a modern web browser (Chrome, Firefox, Safari, Edge) with WebGL and MediaStream support.

## License

Copyright © 2025-2026 RealEye sp. z o.o.

This project is available under dual licensing:
1. **GNU AGPL v3 or later** — see [LICENSE-AGPL.md](LICENSE-AGPL.md)
2. **Commercial license** — see [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)

Third-party components remain subject to their own licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
