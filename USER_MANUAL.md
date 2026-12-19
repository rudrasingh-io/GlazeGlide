# Glaze Glide — User Manual

Welcome to the Glaze Glide user manual. This guide walks you through operating the application for hands-free gaze interaction.

## 1. Start Camera

When you first open Glaze Glide, the camera is off by default to protect your privacy.

1. Click the **Start Camera** button.
2. Your browser will prompt you to grant camera access.
3. Click **Allow** so the application can see your face.

*Note: All video processing happens securely and locally on your device.*

## 2. Environmental Readiness

Before calibrating, the application performs a readiness check to ensure optimal tracking:

- **Lighting**: Ensure your face is evenly lit from the front. Avoid strong backlighting (like sitting with your back to a bright window).
- **Positioning**: Center your face within the camera preview box. You should be about an arm's length away from the screen.
- **Stability**: Ensure the camera and the screen are stable.

When the system detects a clear view of your face, it will indicate that it is ready for calibration.

## 3. Calibration

Calibration teaches the system how your eyes move relative to your specific screen and camera angle.

1. Click **Start Calibration**.
2. A sequence of 17 targets will appear one by one across your screen.
3. For each target, look directly at its center.
4. Keep your head as still as possible while following the targets only with your eyes.
5. The system will automatically capture data points for each target before moving to the next.

## 4. Start Tracking

Once all 17 points have been captured, the system applies the calibration. The application will transition into active tracking mode. A visual gaze cursor will appear on your screen, indicating exactly where the system believes you are looking.

## 5. Look at a Target

To interact with elements on the screen using your eyes:

1. Identify an interactive target (such as a button or a link).
2. Move your gaze to look directly at the target.
3. Keep your head still; let your eyes guide the cursor to the target.

## 6. Hold Gaze for Dwell

Instead of clicking a mouse, Glaze Glide uses a "dwell" mechanic:

1. Once your gaze cursor is positioned over the target, hold your focus steadily on that exact spot.
2. A visual dwell indicator (like a loading ring or filling animation) will begin to activate on the target.
3. Continue holding your gaze on the target until the indicator fills completely.

## 7. Interaction Activates

When the dwell timer completes its cycle, the interaction activates. This is functionally equivalent to clicking the element with a mouse. The application will respond by triggering the button or link you focused on.

## 8. Reset and Recalibrate

If you notice the gaze cursor is drifting or no longer aligns accurately with where you are looking (which can happen if you change your posture or lighting conditions shift):

1. Click the **Recalibrate** button.
2. This resets your session data and restarts the 17-point calibration flow.
3. Perform the calibration again while maintaining your new, comfortable posture.

If you simply want to stop the tracker entirely, you can reset the system to its initial state.

## FAQ

- **Does Glaze Glide send my webcam video to a server?**  
  No. All face detection, calibration regression, Kalman smoothing, and gaze predictions run locally inside your browser. Only static MediaPipe model/WASM files are fetched on initial load (and those can also be self-hosted via `npm run download-models`).
- **Why is the Start Calibration button disabled?**  
  Check the **Environmental Readiness** panel in the left sidebar. Ensure your camera is started, your face is centered in the frame, and you are looking directly toward the screen in Landmarker mode.
- **Why does the gaze cursor drift over time?**  
  Significant changes in head distance, posture, or room lighting after calibration can shift predictions. Click **Recalibrate** to refresh the 17-point model for your current posture.
- **How long do I need to look at a target to activate it?**  
  Hold your gaze on the target for **1 second (1000 ms)**. A short `200 ms` grace period prevents accidental resets from natural blinks.
