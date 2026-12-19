import type { ItemId } from "./inventory.ts";

export type RecipeId = "plank" | "shield" | "boomerang";

export type Recipe = {
  id: RecipeId;
  name: string;
  materials: Array<{ id: ItemId; count: number }>;
  result: ItemId;
  seconds: number;
  xp: number;
};

export const RECIPES: Recipe[] = [
  {
    id: "plank",
    name: "Plank",
    materials: [{ id: "logs", count: 2 }],
    result: "plank",
    seconds: 3,
    xp: 8,
  },
  {
    id: "shield",
    name: "Wooden Shield",
    materials: [{ id: "plank", count: 3 }],
    result: "wooden-shield",
    seconds: 8,
    xp: 10,
  },
  {
    id: "boomerang",
    name: "Wooden Boomerang",
    materials: [
      { id: "plank", count: 2 },
      { id: "logs", count: 1 },
    ],
    result: "wooden-boomerang",
    seconds: 6,
    xp: 12,
  },
];

export function recipeById(id: string): Recipe | undefined {
  return RECIPES.find((recipe) => recipe.id === id);
}
