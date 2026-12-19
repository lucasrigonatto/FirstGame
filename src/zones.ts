export type ZoneId =
  | "havenbrook"
  | "south-fields"
  | "riverbend"
  | "west-cliffs"
  | "north-mountains"
  | "wolf-den"
  | "east-forest";

export const ZONE_NAMES: Record<ZoneId, string> = {
  havenbrook: "Havenbrook",
  "south-fields": "South Fields",
  riverbend: "Riverbend",
  "west-cliffs": "West Cliffs",
  "north-mountains": "North Mountains",
  "wolf-den": "Wolf Den",
  "east-forest": "East Forest",
};

export function zoneAt(x: number, z: number): ZoneId {
  if (Math.hypot(x - 8, z - 206) < 28) {
    return "wolf-den";
  }
  if (z > 128) {
    return "north-mountains";
  }
  if (x < -48 && z > 36 && z < 120) {
    return "west-cliffs";
  }
  if (x > 48 && z > 28) {
    return "east-forest";
  }
  if (z > 40 && z < 78 && x > 6 && x < 40) {
    return "riverbend";
  }
  if (Math.abs(x) < 34 && z > -34 && z < 34) {
    return "havenbrook";
  }
  return "south-fields";
}
