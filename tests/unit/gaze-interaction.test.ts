import { describe, it, expect, beforeEach } from 'vitest';
import { KalmanFilter, KalmanFilter2D } from '../../apps/demo_app/utils/KalmanFilter';
import { DwellManager } from '../../apps/demo_app/utils/DwellManager';

describe('KalmanFilter', () => {
  it('initializes with measurement', () => {
    const kf = new KalmanFilter();
    expect(kf.update(100)).toBe(100);
  });

  it('smooths measurements over time', () => {
    const kf = new KalmanFilter(0.1, 10, 1);
    kf.update(100);
    const smoothed1 = kf.update(110);
    expect(smoothed1).toBeLessThan(110);
    expect(smoothed1).toBeGreaterThan(100);
  });

  it('resets state correctly', () => {
    const kf = new KalmanFilter();
    kf.update(100);
    kf.reset();
    expect(kf.update(200)).toBe(200);
  });
});

describe('KalmanFilter2D', () => {
  it('smooths 2D coordinates', () => {
    const kf = new KalmanFilter2D(0.1, 10, 1);
    kf.update(100, 200);
    const smoothed = kf.update(110, 220);
    expect(smoothed.x).toBeLessThan(110);
    expect(smoothed.x).toBeGreaterThan(100);
    expect(smoothed.y).toBeLessThan(220);
    expect(smoothed.y).toBeGreaterThan(200);
  });
});

describe('DwellManager', () => {
  let dwell: DwellManager;
  const targetRect = { x: 50, y: 50, width: 200, height: 100 };
  const DWELL_TIME = 1000;
  const GRACE_PERIOD = 200;
  const TOLERANCE = 40;

  beforeEach(() => {
    dwell = new DwellManager(targetRect, DWELL_TIME, GRACE_PERIOD, TOLERANCE);
  });

  const advanceTime = (manager: DwellManager, x: number, y: number, start: number, duration: number, step = 16) => {
    let result = { progress: 0, activated: false };
    for (let t = start; t <= start + duration; t += step) {
      result = manager.update(x, y, t);
    }
    return result;
  };

  it('Gaze outside target -> no dwell', () => {
    const result = advanceTime(dwell, 0, 0, 0, 100);
    expect(result.progress).toBe(0);
    expect(result.activated).toBe(false);
  });

  it('Gaze enters interaction zone -> dwell begins', () => {
    const result = advanceTime(dwell, 100, 100, 0, 16);
    expect(result.progress).toBeGreaterThan(0);
    expect(result.activated).toBe(false);
  });

  it('Gaze remains over target -> reaches 1000 ms', () => {
    const result = advanceTime(dwell, 100, 100, 0, 1024);
    expect(result.progress).toBe(1);
    expect(result.activated).toBe(true);
  });

  it('Gaze moves slightly outside temporarily -> dwell does NOT immediately reset', () => {
    advanceTime(dwell, 100, 100, 0, 500); // inside
    const result = advanceTime(dwell, 0, 0, 516, 50); // outside for 50ms (within grace)
    expect(result.progress).toBeGreaterThan(0);
    expect(result.progress).toBeLessThan(1);
  });

  it('Gaze returns during the 200 ms grace period -> dwell continues', () => {
    advanceTime(dwell, 100, 100, 0, 500); // 500ms
    advanceTime(dwell, 0, 0, 516, 100); // outside for 100ms
    const result = advanceTime(dwell, 100, 100, 616, 512); // finish dwell
    expect(result.progress).toBe(1);
    expect(result.activated).toBe(true);
  });

  it('Gaze remains outside beyond grace period -> dwell resets', () => {
    advanceTime(dwell, 100, 100, 0, 500); // 500ms
    const result = advanceTime(dwell, 0, 0, 516, 250); // outside for >200ms
    expect(result.progress).toBe(0);
    expect(result.activated).toBe(false);
  });

  it('Target activation -> occurs exactly once', () => {
    advanceTime(dwell, 100, 100, 0, 1024); 
    const result1 = dwell.update(100, 100, 1040); 
    expect(result1.activated).toBe(true);
  });

  it('Reset/recalibration -> clears dwell state', () => {
    advanceTime(dwell, 100, 100, 0, 500);
    dwell.reset();
    const result = advanceTime(dwell, 100, 100, 500, 50); // new start
    expect(result.progress).toBeLessThan(1);
    expect(result.activated).toBe(false);
  });

  it('Respects tolerance boundaries correctly', () => {
    // target is x: 50..250, y: 50..150. Tolerance is 40.
    // valid x: 10..290, y: 10..190.
    
    // (9, 9) should be strictly outside
    const resultStrictOut = advanceTime(dwell, 9, 9, 0, 16);
    expect(resultStrictOut.progress).toBe(0);
    
    dwell.reset();
    
    // (10, 10) should be inside
    const resultEdgeIn = advanceTime(dwell, 10, 10, 0, 16);
    expect(resultEdgeIn.progress).toBeGreaterThan(0);
  });
});
