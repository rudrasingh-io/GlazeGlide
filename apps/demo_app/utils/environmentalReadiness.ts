import { type FaceDetectionResult, type FaceLandmarkerResult } from '@lib/index';

export interface ReadinessState {
    cameraReady: boolean;
    faceDetected: boolean;
    faceCentered: boolean;
    headPositionGood: boolean;
    isReady: boolean;
    notReadyReason: string | null;
}

function normalizeAngle(angle: number): number {
    let normalized = angle;
    if (normalized > Math.PI / 2) {
        normalized -= Math.PI;
    } else if (normalized < -Math.PI / 2) {
        normalized += Math.PI;
    }
    return normalized;
}

export function evaluateEnvironmentalReadiness(
    isPreviewStarted: boolean,
    videoDimensions: { width: number; height: number } | null,
    faceDetection: FaceDetectionResult | null
): ReadinessState {
    // FIX: Completely remove the 640x480 resolution requirement. 
    // If the webcam produces any valid frames (width > 0), it is ready.
    // This fixes the "warning for camera ready" on 640x360 or custom resolution cameras.
    const cameraReady = isPreviewStarted && !!videoDimensions && videoDimensions.width > 0 && videoDimensions.height > 0;
    
    const faceDetected = faceDetection !== null && faceDetection.confidence >= 0.5;
    
    let faceCentered = false;
    let headPositionGood = false;
    let hasHeadPose = false;

    if (faceDetected && faceDetection && videoDimensions) {
        const { boundingBox } = faceDetection;
        const faceCenterX = boundingBox.x + boundingBox.width / 2;
        const faceCenterY = boundingBox.y + boundingBox.height / 2;
        
        const minX = videoDimensions.width * 0.25;
        const maxX = videoDimensions.width * 0.75;
        const minY = videoDimensions.height * 0.25;
        const maxY = videoDimensions.height * 0.75;

        if (faceCenterX >= minX && faceCenterX <= maxX && faceCenterY >= minY && faceCenterY <= maxY) {
            faceCentered = true;
        }

        if ('headPose' in faceDetection) {
            const landmarkerResult = faceDetection as FaceLandmarkerResult;
            if (landmarkerResult.headPose) {
                hasHeadPose = true;
                
                // Use headPose.yaw for Yaw, headPose.roll for Pitch.
                // Normalize them to remove any PI/-PI baseline rotation applied by MediaPipe matrix mapping.
                const actualYaw = normalizeAngle(landmarkerResult.headPose.yaw);
                const actualPitch = normalizeAngle(landmarkerResult.headPose.roll);
                
                if (Math.abs(actualYaw) <= 0.25 && Math.abs(actualPitch) <= 0.25) {
                    headPositionGood = true;
                }
            }
        }
    }

    const isReady = cameraReady && faceDetected && faceCentered && headPositionGood;
    
    let notReadyReason = null;
    if (!isReady) {
        if (!cameraReady) {
            notReadyReason = 'Start camera to begin.';
        } else if (!faceDetected) {
            notReadyReason = 'Position face in camera before calibration.';
        } else if (!faceCentered) {
            notReadyReason = 'Center your face before calibration.';
        } else if (!hasHeadPose) {
            notReadyReason = 'Head position unavailable (use landmarker mode).';
        } else if (!headPositionGood) {
            notReadyReason = 'Look toward the screen before calibration.';
        } else {
            notReadyReason = 'Not ready for calibration.';
        }
    }

    return {
        cameraReady,
        faceDetected,
        faceCentered,
        headPositionGood,
        isReady,
        notReadyReason,
    };
}
