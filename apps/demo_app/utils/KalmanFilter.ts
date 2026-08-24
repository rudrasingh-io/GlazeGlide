export class KalmanFilter {
  private q: number; // process noise
  private r: number; // measurement noise
  private x: number | null; // state
  private p: number; // error covariance
  private k: number; // kalman gain

  constructor(q = 0.05, r = 10, p = 1) {
    this.q = q;
    this.r = r;
    this.x = null;
    this.p = p;
    this.k = 0;
  }

  update(measurement: number): number {
    if (this.x === null) {
      this.x = measurement;
      return this.x;
    }

    // Prediction
    this.p = this.p + this.q;

    // Measurement Update
    this.k = this.p / (this.p + this.r);
    this.x = this.x + this.k * (measurement - this.x);
    this.p = (1 - this.k) * this.p;

    return this.x;
  }

  reset() {
    this.x = null;
  }
}

export class KalmanFilter2D {
  private kx: KalmanFilter;
  private ky: KalmanFilter;

  constructor(q = 0.05, r = 10, p = 1) {
    this.kx = new KalmanFilter(q, r, p);
    this.ky = new KalmanFilter(q, r, p);
  }

  update(x: number, y: number): { x: number; y: number } {
    return {
      x: this.kx.update(x),
      y: this.ky.update(y)
    };
  }

  reset() {
    this.kx.reset();
    this.ky.reset();
  }
}
