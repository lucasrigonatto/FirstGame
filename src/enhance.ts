export const MAX_ENHANCE = 15;
export const PLAYABLE_ENHANCE = 5;

export type EnhanceStep = {
  level: number;
  gold: number;
  ore: number;
  success: number;
};

export const ENHANCE_STEPS: EnhanceStep[] = [
  { level: 1, gold: 20, ore: 1, success: 1 },
  { level: 2, gold: 35, ore: 2, success: 1 },
  { level: 3, gold: 50, ore: 3, success: 1 },
  { level: 4, gold: 80, ore: 4, success: 0.8 },
  { level: 5, gold: 120, ore: 5, success: 0.6 },
  { level: 6, gold: 160, ore: 6, success: 0.5 },
  { level: 7, gold: 210, ore: 7, success: 0.45 },
  { level: 8, gold: 270, ore: 8, success: 0.4 },
  { level: 9, gold: 340, ore: 9, success: 0.35 },
  { level: 10, gold: 420, ore: 10, success: 0.3 },
  { level: 11, gold: 520, ore: 12, success: 0.25 },
  { level: 12, gold: 640, ore: 14, success: 0.2 },
  { level: 13, gold: 780, ore: 16, success: 0.16 },
  { level: 14, gold: 940, ore: 18, success: 0.12 },
  { level: 15, gold: 1120, ore: 20, success: 0.08 },
];

export function enhanceStep(currentPlus: number): EnhanceStep | null {
  return ENHANCE_STEPS.find((step) => step.level === currentPlus + 1) ?? null;
}

export function glowTier(plus: number): "none" | "white" | "blue" {
  if (plus >= 4) {
    return "blue";
  }
  if (plus >= 1) {
    return "white";
  }
  return "none";
}
