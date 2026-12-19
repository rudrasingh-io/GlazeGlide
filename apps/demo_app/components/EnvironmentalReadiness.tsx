import React from 'react';
import type { FaceDetectionResult, FaceLandmarkerResult } from '@lib/index';
import { evaluateEnvironmentalReadiness } from '../utils/environmentalReadiness';

export interface EnvironmentalReadinessProps {
    isPreviewStarted: boolean;
    videoDimensions: { width: number; height: number } | null;
    webcamFps: number | null;
    faceDetection: FaceDetectionResult | null;
}

export const EnvironmentalReadiness: React.FC<EnvironmentalReadinessProps> = ({
    isPreviewStarted,
    videoDimensions,
    webcamFps,
    faceDetection,
}) => {
    const readiness = evaluateEnvironmentalReadiness(isPreviewStarted, videoDimensions, faceDetection);
    const { cameraReady, faceDetected, faceCentered, headPositionGood, isReady } = readiness;

    const resolutionText = videoDimensions ? `${videoDimensions.width} × ${videoDimensions.height}` : 'N/A';
    const fpsText = webcamFps ? `${webcamFps} FPS` : 'N/A';
    
    let hasHeadPose = false;
    if (faceDetected && faceDetection && 'headPose' in faceDetection) {
        hasHeadPose = !!(faceDetection as FaceLandmarkerResult).headPose;
    }

    return (
        <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '16px', margin: '16px 0', backgroundColor: '#f9f9f9', minWidth: '300px' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', textTransform: 'uppercase', color: '#555' }}>Environmental Readiness</h4>
            
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px 0', fontSize: '14px', lineHeight: '1.5' }}>
                <li style={{ color: cameraReady ? '#4caf50' : '#f44336' }}>
                    {cameraReady ? '✓ Camera ready' : '⚠ Camera not started'}
                </li>
                <li style={{ color: faceDetected ? '#4caf50' : '#f44336' }}>
                    {faceDetected ? '✓ Face detected' : '⚠ Face not detected'}
                </li>
                {faceDetected && (
                    <li style={{ color: faceCentered ? '#4caf50' : '#ff9800' }}>
                        {faceCentered ? '✓ Face centered' : '⚠ Face not centered'}
                    </li>
                )}
                {faceDetected && (
                    <li style={{ color: headPositionGood ? '#4caf50' : '#ff9800' }}>
                        {hasHeadPose 
                            ? (headPositionGood ? '✓ Head position good' : '⚠ Head not facing screen')
                            : '⚠ Head position unavailable'}
                    </li>
                )}
            </ul>

            <div style={{ fontSize: '12px', color: '#777', marginBottom: '16px', borderTop: '1px solid #eee', paddingTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Resolution</span>
                    <span>{resolutionText}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Frame rate</span>
                    <span>{fpsText}</span>
                </div>
            </div>

            <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: isReady ? '#4caf50' : '#ff9800' }}>
                {isReady ? 'READY FOR CALIBRATION' : (
                    !cameraReady ? '→ Start camera to begin' :
                    !faceDetected ? '→ Position face in camera' :
                    !faceCentered ? '→ Center your face on the screen' :
                    !hasHeadPose ? '→ Switch to Landmarker mode' :
                    !headPositionGood ? '→ Look toward the screen' : 'NOT READY'
                )}
            </div>
        </div>
    );
};
