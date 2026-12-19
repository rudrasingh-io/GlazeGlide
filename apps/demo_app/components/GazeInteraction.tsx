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

const getTargetRect = () => {
    const width = 200;
    const height = 100;
    if (typeof window === 'undefined') {
        return { x: 50, y: 340, width, height };
    }
    return {
        x: Math.max(24, window.innerWidth - width - 24),
        y: 340,
        width,
        height,
    };
};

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
    
    const [targetRect, setTargetRect] = useState(getTargetRect);
    const dwellManagerRef = useRef(new DwellManager(targetRect, 1000));

    useEffect(() => {
        const handleResize = () => {
            const nextRect = getTargetRect();
            setTargetRect(nextRect);
            dwellManagerRef.current.setTargetRect(nextRect);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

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
            {/* Gaze Interaction Status Panel */}
            <div style={{
                position: 'absolute',
                top: `${targetRect.y + targetRect.height + 16}px`,
                left: `${targetRect.x}px`,
                width: `${targetRect.width}px`,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                padding: '12px 16px',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '1px solid #e0e0e0',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontFamily: 'system-ui, -apple-system, sans-serif'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', fontWeight: 600, color: '#333' }}>
                    <span>Gaze Interaction</span>
                    <span style={{ color: targetActivated ? '#4caf50' : '#ffa000', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {targetActivated ? '● Active' : '○ Waiting'}
                    </span>
                </div>
                
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        <span>Dwell</span>
                        <span>{Math.round(dwellProgress * 100)}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#eee', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                            width: `${dwellProgress * 100}%`, 
                            height: '100%', 
                            backgroundColor: targetActivated ? '#4caf50' : '#2196f3',
                            transition: 'width 0.1s linear, background-color 0.3s'
                        }} />
                    </div>
                </div>
            </div>

            {/* Test Target */}
            <div 
                data-testid="gaze-test-target"
                style={{
                    position: 'absolute',
                    top: targetRect.y,
                    left: targetRect.x,
                    width: targetRect.width,
                    height: targetRect.height,
                    backgroundColor: targetActivated ? 'rgba(76, 175, 80, 0.9)' : 'rgba(255, 255, 255, 0.95)',
                    border: targetActivated ? '2px solid #4caf50' : '2px solid #e0e0e0',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: targetActivated ? '0 8px 16px rgba(76, 175, 80, 0.2)' : '0 4px 12px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    backdropFilter: 'blur(4px)'
                }}
            >
                <span style={{ 
                    fontSize: '11px', 
                    textTransform: 'uppercase', 
                    letterSpacing: '0.5px',
                    color: targetActivated ? 'rgba(255,255,255,0.9)' : '#888',
                    marginBottom: '4px'
                }}>
                    Gaze Target
                </span>
                <span style={{ 
                    fontWeight: 600, 
                    fontSize: '14px',
                    color: targetActivated ? 'white' : '#333' 
                }}>
                    {targetActivated ? 'Activated!' : 'Look Here'}
                </span>
                
                {/* Dwell Progress Bar */}
                <div style={{
                    width: '70%',
                    height: '6px',
                    backgroundColor: targetActivated ? 'rgba(255,255,255,0.3)' : '#f0f0f0',
                    marginTop: '12px',
                    borderRadius: '3px',
                    overflow: 'hidden'
                }}>
                    <div 
                        data-testid="dwell-progress"
                        style={{
                            width: `${dwellProgress * 100}%`,
                            height: '100%',
                            backgroundColor: targetActivated ? 'white' : '#2196f3',
                            transition: 'width 0.1s linear, background-color 0.3s'
                        }} 
                    />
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
                        width: '20px',
                        height: '20px',
                        backgroundColor: 'rgba(33, 150, 243, 0.2)',
                        border: '2px solid #2196f3',
                        borderRadius: '50%',
                        transform: 'translate(-50%, -50%)',
                        boxShadow: '0 0 8px rgba(33, 150, 243, 0.4)',
                        transition: 'opacity 0.2s',
                        opacity: targetActivated ? 0.5 : 1
                    }} 
                />
            )}
        </div>
    );
};
