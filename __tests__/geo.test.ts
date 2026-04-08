import {
  haversineDistance,
  smoothGPSPath,
  calculatePace,
  formatPace,
  formatDistance,
  formatDuration,
  estimateCalories,
  getBoundingBox,
} from '../lib/geo';

describe('Haversine Distance', () => {
  it('calculates distance between two known points', () => {
    // London points ~155m apart
    const dist = haversineDistance([51.5074, -0.1278], [51.5085, -0.1290]);
    expect(dist).toBeGreaterThan(100);
    expect(dist).toBeLessThan(200);
  });

  it('returns 0 for same point', () => {
    const dist = haversineDistance([51.5074, -0.1278], [51.5074, -0.1278]);
    expect(dist).toBeCloseTo(0);
  });

  it('handles large distances', () => {
    // London to Paris ~340km
    const dist = haversineDistance([51.5074, -0.1278], [48.8566, 2.3522]);
    expect(dist).toBeGreaterThan(300000);
    expect(dist).toBeLessThan(400000);
  });
});

describe('GPS Path Smoothing', () => {
  it('removes GPS noise (points too close together)', () => {
    const noisy: [number, number][] = [
      [51.5074, -0.1278],
      [51.5074, -0.12781], // ~1m away (noise)
      [51.5085, -0.1290],
    ];
    const smooth = smoothGPSPath(noisy, 5);
    expect(smooth.length).toBe(2);
  });

  it('keeps all points if they are far enough apart', () => {
    const points: [number, number][] = [
      [51.5074, -0.1278],
      [51.5080, -0.1285], // ~90m away
      [51.5085, -0.1290], // ~70m away
    ];
    const smooth = smoothGPSPath(points, 5);
    expect(smooth.length).toBe(3);
  });

  it('returns empty array for empty input', () => {
    expect(smoothGPSPath([])).toEqual([]);
  });

  it('returns single point for single input', () => {
    const result = smoothGPSPath([[51.5074, -0.1278]]);
    expect(result.length).toBe(1);
  });
});

describe('Pace Calculations', () => {
  it('calculates pace correctly', () => {
    // 5 min per km = 300 sec per km
    const pace = calculatePace(1000, 300);
    expect(pace).toBe(300);
  });

  it('returns 0 for zero distance', () => {
    expect(calculatePace(0, 300)).toBe(0);
  });

  it('formats pace correctly', () => {
    expect(formatPace(300)).toBe('5:00 /km');
    expect(formatPace(323)).toBe('5:23 /km');
    expect(formatPace(0)).toBe('--:-- /km');
  });
});

describe('Formatters', () => {
  it('formats distance in meters', () => {
    expect(formatDistance(500)).toBe('500m');
  });

  it('formats distance in kilometers', () => {
    expect(formatDistance(1500)).toBe('1.50km');
    expect(formatDistance(10000)).toBe('10.00km');
  });

  it('formats duration without hours', () => {
    expect(formatDuration(300)).toBe('5:00');
    expect(formatDuration(65)).toBe('1:05');
  });

  it('formats duration with hours', () => {
    expect(formatDuration(3661)).toBe('1:01:01');
  });
});

describe('Calorie Estimation', () => {
  it('estimates calories based on distance', () => {
    // 5km should be ~300 calories
    const cal = estimateCalories(5000, 1500);
    expect(cal).toBe(300);
  });
});

describe('Bounding Box', () => {
  it('calculates correct bounding box', () => {
    const coords: [number, number][] = [
      [51.5, -0.13],
      [51.52, -0.11],
      [51.51, -0.12],
    ];
    const bbox = getBoundingBox(coords);
    expect(bbox.minLat).toBe(51.5);
    expect(bbox.maxLat).toBe(51.52);
    expect(bbox.minLng).toBe(-0.13);
    expect(bbox.maxLng).toBe(-0.11);
  });
});
