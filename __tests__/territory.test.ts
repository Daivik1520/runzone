import { routeToCells, cellsToKm2, cellToPolygon } from '../lib/territory';

// Mock h3-js
jest.mock('h3-js', () => ({
  latLngToCell: jest.fn((lat: number, lng: number, res: number) => {
    // Generate a deterministic fake cell ID based on coordinates
    const latPart = Math.floor(lat * 1000).toString(16).padStart(4, '0');
    const lngPart = Math.floor(Math.abs(lng) * 1000).toString(16).padStart(4, '0');
    return `8a${latPart}${lngPart}fff`;
  }),
  gridPathCells: jest.fn((start: string, end: string) => {
    if (start === end) return [start];
    return [start, `8a0000intermediate`, end];
  }),
  cellToBoundary: jest.fn(() => [
    [51.5074, -0.1278],
    [51.5075, -0.1277],
    [51.5076, -0.1278],
    [51.5076, -0.1279],
    [51.5075, -0.1280],
    [51.5074, -0.1279],
  ]),
  cellArea: jest.fn((res: number, unit: string) => {
    if (res === 10 && unit === 'km2') return 0.0000150955;
    return 0;
  }),
  cellToLatLng: jest.fn(() => [51.5074, -0.1278]),
}));

describe('Zone Calculation', () => {
  it('returns empty array for less than 2 coordinates', () => {
    expect(routeToCells([[51.5074, -0.1278]])).toEqual([]);
    expect(routeToCells([])).toEqual([]);
  });

  it('converts GPS coords to H3 cells', () => {
    const coords: [number, number][] = [
      [51.5074, -0.1278],
      [51.5085, -0.1290],
    ];
    const cells = routeToCells(coords);
    expect(cells.length).toBeGreaterThan(0);
    cells.forEach((cell) => {
      expect(typeof cell).toBe('string');
      expect(cell.length).toBeGreaterThan(0);
    });
  });

  it('removes duplicate cells', () => {
    const coords: [number, number][] = [
      [51.5074, -0.1278],
      [51.5074, -0.1278], // same point
      [51.5085, -0.1290],
    ];
    const cells = routeToCells(coords);
    const unique = new Set(cells);
    expect(cells.length).toBe(unique.size);
  });

  it('calculates km2 accurately', () => {
    const cells = ['8a2a1072b59ffff'];
    const km2 = cellsToKm2(cells);
    expect(km2).toBeGreaterThan(0);
    expect(km2).toBeLessThan(1);
  });

  it('returns 0 km2 for empty array', () => {
    expect(cellsToKm2([])).toBe(0);
  });
});

describe('Cell to Polygon', () => {
  it('converts cell ID to GeoJSON Feature', () => {
    const feature = cellToPolygon('8a2a1072b59ffff');
    expect(feature.type).toBe('Feature');
    expect(feature.geometry.type).toBe('Polygon');
    expect(feature.geometry.coordinates[0].length).toBeGreaterThan(3);
    expect(feature.properties?.cellId).toBe('8a2a1072b59ffff');
  });

  it('polygon coordinates are [lng, lat] format', () => {
    const feature = cellToPolygon('8a2a1072b59ffff');
    const firstCoord = feature.geometry.coordinates[0][0];
    // h3 returns [lat, lng], we convert to [lng, lat]
    expect(firstCoord[0]).toBeCloseTo(-0.1278, 3); // lng
    expect(firstCoord[1]).toBeCloseTo(51.5074, 3); // lat
  });
});
