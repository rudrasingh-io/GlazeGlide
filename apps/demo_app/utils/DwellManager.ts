export class DwellManager {
  private targetRect: { x: number; y: number; width: number; height: number };
  private dwellDurationMs: number;
  private gracePeriodMs: number;
  private tolerancePx: number;

  private accumulatedMs: number = 0;
  private lastUpdateMs: number | null = null;
  private timeOutsideStartedMs: number | null = null;
  private isActivated = false;

  constructor(
    targetRect: { x: number; y: number; width: number; height: number },
    dwellDurationMs = 1000,
    gracePeriodMs = 200,
    tolerancePx = 40
  ) {
    this.targetRect = targetRect;
    this.dwellDurationMs = dwellDurationMs;
    this.gracePeriodMs = gracePeriodMs;
    this.tolerancePx = tolerancePx;
  }

  update(gazeX: number, gazeY: number, nowMs: number): { progress: number; activated: boolean } {
    if (this.lastUpdateMs === null) {
      this.lastUpdateMs = nowMs;
    }
    
    let dt = nowMs - this.lastUpdateMs;
    this.lastUpdateMs = nowMs;

    // Cap dt to prevent huge jumps if update is paused (e.g. browser tab inactive)
    if (dt > 100) {
      dt = 16;
    }

    const inTarget =
      gazeX >= this.targetRect.x - this.tolerancePx &&
      gazeX <= this.targetRect.x + this.targetRect.width + this.tolerancePx &&
      gazeY >= this.targetRect.y - this.tolerancePx &&
      gazeY <= this.targetRect.y + this.targetRect.height + this.tolerancePx;

    if (inTarget) {
      this.timeOutsideStartedMs = null;
      this.accumulatedMs += dt;
      
      if (this.accumulatedMs >= this.dwellDurationMs && !this.isActivated) {
        this.isActivated = true;
      }
    } else {
      if (this.accumulatedMs > 0) { // Only start grace period if we were already dwelling
        if (this.timeOutsideStartedMs === null) {
          this.timeOutsideStartedMs = nowMs;
        }
        
        const timeOutside = nowMs - this.timeOutsideStartedMs;
        if (timeOutside > this.gracePeriodMs) {
          this.resetInternal();
          return { progress: 0, activated: false };
        }
      } else {
        // We never started dwelling, just stay reset
        this.resetInternal();
      }
    }

    const progress = Math.min(this.accumulatedMs / this.dwellDurationMs, 1);
    return { progress, activated: this.isActivated };
  }

  reset() {
    this.resetInternal();
    this.lastUpdateMs = null;
  }

  setTargetRect(targetRect: { x: number; y: number; width: number; height: number }) {
    this.targetRect = targetRect;
  }

  private resetInternal() {
    this.accumulatedMs = 0;
    this.timeOutsideStartedMs = null;
    this.isActivated = false;
  }
}
