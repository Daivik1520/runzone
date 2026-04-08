import * as h3 from 'h3-js';
import { H3_RESOLUTION } from './constants';

export function routeToCells(coords: [number, number][]): string[] {
  if (coords.length < 2) return [];
  const cells = new Set<string>();

  for (let i = 0; i < coords.length - 1; i++) {
    const startCell = h3.latLngToCell(coords[i][0], coords[i][1], H3_RESOLUTION);
    const endCell = h3.latLngToCell(coords[i + 1][0], coords[i + 1][1], H3_RESOLUTION);

    if (startCell === endCell) {
      cells.add(startCell);
      continue;
    }

    try {
      const lineCells = h3.gridPathCells(startCell, endCell);
      lineCells.forEach((c) => cells.add(c));
    } catch {
      // gridPathCells can fail if cells are too far apart, fall back to just endpoints
      cells.add(startCell);
      cells.add(endCell);
    }
  }

  // Add the last point
  const lastCoord = coords[coords.length - 1];
  cells.add(h3.latLngToCell(lastCoord[0], lastCoord[1], H3_RESOLUTION));

  return Array.from(cells);
}

export function cellToPolygon(cellId: string): GeoJSON.Feature {
  const boundary = h3.cellToBoundary(cellId);
  return {
    type: 'Feature',
    properties: { cellId },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          ...boundary.map(([lat, lng]) => [lng, lat]),
          [boundary[0][1], boundary[0][0]],
        ],
      ],
    },
  };
}

export function cellsToGeoJSON(
  cells: { cellId: string; color: string; ownerId: string }[]
): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: cells.map((cell) => {
      const feature = cellToPolygon(cell.cellId);
      feature.properties = {
        ...feature.properties,
        color: cell.color,
        ownerId: cell.ownerId,
      };
      return feature;
    }),
  };
}

export function cellsToKm2(cellIds: string[]): number {
  if (cellIds.length === 0) return 0;
  return cellIds.length * h3.cellArea(H3_RESOLUTION, 'km2');
}

export function getCellCenter(cellId: string): [number, number] {
  const [lat, lng] = h3.cellToLatLng(cellId);
  return [lat, lng];
}

export function getResolutionForZoom(zoom: number): number {
  if (zoom < 10) return 6;
  if (zoom < 12) return 7;
  if (zoom < 14) return 8;
  if (zoom < 16) return 9;
  return 10;
}
