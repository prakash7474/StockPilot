import type { Department, FloorZone } from '@/types';
import { attachZones, type ZoneDef } from './shared';
import { supermarketZones } from './supermarketZones';
import { clothingZones } from './clothingZones';
import { electronicsZones } from './electronicsZones';

/** Zone definitions keyed by floor id. */
export const FLOOR_ZONE_DEFS: Record<string, ZoneDef[]> = {
  ...supermarketZones,
  ...clothingZones,
  ...electronicsZones,
};

/** Build the placed zones for one floor from its department placements. */
export function buildFloorZones(floorId: string, departments: Department[]): FloorZone[] {
  return attachZones(departments, FLOOR_ZONE_DEFS[floorId] ?? []);
}
