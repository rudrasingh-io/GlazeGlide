import React, { useEffect, useState, useRef } from 'react';
import { GazePoint } from '../../../lib/types';
import { KalmanFilter2D } from '../utils/KalmanFilter';
import { DwellManager } from '../utils/DwellManager';

interface GazeInteractionProps {
    rawGaze: GazePoint | null;
    isTracking: boolean;
    isCalibrating: boolean;
    noFaceDetected: boolean;
}

export const GazeInteraction: React.FC<GazeInteractionProps> = ({
    rawGaze,
    isTracking,
    isCalibrating,
    noFaceDetected
}) => {
    const [smoothedGaze, setSmoothedGaze] = useState<GazePoint | null>(null);
    const kalmanRef = useRef(new KalmanFilter2D(0.05, 10, 1));
    
    const [dwellProgress, setDwellProgress] = useState(0);
    const [targetActivated, setTargetActivated] = useState(false);
    
    const targetRect = { x: 50, y: 50, width: 200, height: 100 };
    const dwellManagerRef = useRef(new DwellManager(targetRect, 1000));

    // Reset on state changes (do NOT reset on noFaceDetected to prevent jitter/glitter)
    useEffect(() => {
        if (!isTracking || isCalibrating) {
            kalmanRef.current.reset();
            dwellManagerRef.current.reset();
            setSmoothedGaze(null);
            setDwellProgress(0);
            setTargetActivated(false);
        }
    }, [isTracking, isCalibrating]);

    useEffect(() => {
        if (!isTracking || isCalibrating || noFaceDetected || !rawGaze) {
            return;
        }

        const smoothed = kalmanRef.current.update(rawGaze.x, rawGaze.y);
        setSmoothedGaze(smoothed);

        const { progress, activated } = dwellManagerRef.current.update(smoothed.x, smoothed.y, performance.now());
        
        setDwellProgress(progress);
        
        if (activated) {
            setTargetActivated(prev => {
                if (!prev) {
                    setTimeout(() => {
                        setTargetActivated(false);
                    }, 2000);
                    return true;
                }
                return prev;
            });
        }
    }, [rawGaze, isTracking, isCalibrating, noFaceDetected]);

    // Handle sustained face loss
    useEffect(() => {
        let timeout: NodeJS.Timeout;
        if (noFaceDetected) {
            timeout = setTimeout(() => {
                setSmoothedGaze(null);
                setDwellProgress(0);
                dwellManagerRef.current.reset();
            }, 500); // 500ms sustained face loss
        }
        return () => clearTimeout(timeout);
    }, [noFaceDetected]);

    if (!isTracking) return null;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 10000 }}>
            {/* Test Target */}
            <div 
                data-testid="gaze-test-target"
                style={{
                    position: 'absolute',
                    top: targetRect.y,
                    left: targetRect.x,
                    width: targetRect.width,
                    height: targetRect.height,
                    backgroundColor: targetActivated ? '#4caf50' : 'rgba(255, 255, 255, 0.8)',
                    border: '2px solid #333',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    transition: 'background-color 0.3s'
                }}
            >
                <span style={{ fontWeight: 'bold', color: targetActivated ? 'white' : '#333' }}>
                    {targetActivated ? 'Target activated!' : 'GAZE TEST TARGET'}
                </span>
                
                {/* Dwell Progress Bar */}
                <div style={{
                    width: '80%',
                    height: '10px',
                    backgroundColor: '#e0e0e0',
                    marginTop: '10px',
                    borderRadius: '5px',
                    overflow: 'hidden'
                }}>
                    <div 
                        data-testid="dwell-progress"
                        style={{
                            width: `${dwellProgress * 100}%`,
                            height: '100%',
                            backgroundColor: '#2196f3',
                            transition: 'width 0.1s linear'
                        }} 
                    />
                </div>
                <div style={{ fontSize: '12px', marginTop: '4px', color: targetActivated ? 'white' : '#666' }}>
                    {Math.round(dwellProgress * 100)}%
                </div>
            </div>

            {/* Smoothed Gaze Cursor */}
            {smoothedGaze && (
                <div 
                    data-testid="smoothed-gaze-cursor"
                    style={{
                        position: 'absolute',
                        top: smoothedGaze.y,
                        left: smoothedGaze.x,
                        width: '24px',
                        height: '24px',
                        backgroundColor: 'rgba(33, 150, 243, 0.5)',
                        border: '3px solid #2196f3',
                        borderRadius: '50%',
                        transform: 'translate(-50%, -50%)',
                        boxShadow: '0 0 10px rgba(33, 150, 243, 0.8)'
                    }} 
                />
            )}
        </div>
    );
};
