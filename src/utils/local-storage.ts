import { MealPlanResponse } from "@/types/nutrition";

const STORAGE_KEY = "ai-nutritionist-plan";

export function savePlanToStorage(plan: MealPlanResponse) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
}

export function loadPlanFromStorage(): MealPlanResponse | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as MealPlanResponse;
  } catch {
    return null;
  }
}

export function clearPlanFromStorage() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}