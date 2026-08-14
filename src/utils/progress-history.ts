import { MealPlanResponse } from "@/types/nutrition";

export type ProgressHistoryItem = {
  day: string;
  weight: number;
  adherence: number;
};

export function generateProgressHistory(
  plan: MealPlanResponse
): ProgressHistoryItem[] {
  const weeklyMeals = plan.weekPlan.flatMap((day) => day.meals);
  const completedCount = weeklyMeals.filter((meal) => meal.completed).length;
  const totalCount = weeklyMeals.length;
  const baseAdherence =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const isLosing = plan.targetWeightKg < plan.currentWeightKg;
  const isGaining = plan.targetWeightKg > plan.currentWeightKg;

  return [
    {
      day: "D-6",
      weight: Number(
        (
          plan.currentWeightKg +
          (isLosing ? 0.8 : isGaining ? -0.8 : 0)
        ).toFixed(1)
      ),
      adherence: Math.max(baseAdherence - 28, 12),
    },
    {
      day: "D-5",
      weight: Number(
        (
          plan.currentWeightKg +
          (isLosing ? 0.6 : isGaining ? -0.6 : 0)
        ).toFixed(1)
      ),
      adherence: Math.max(baseAdherence - 20, 18),
    },
    {
      day: "D-4",
      weight: Number(
        (
          plan.currentWeightKg +
          (isLosing ? 0.5 : isGaining ? -0.5 : 0)
        ).toFixed(1)
      ),
      adherence: Math.max(baseAdherence - 14, 22),
    },
    {
      day: "D-3",
      weight: Number(
        (
          plan.currentWeightKg +
          (isLosing ? 0.3 : isGaining ? -0.3 : 0)
        ).toFixed(1)
      ),
      adherence: Math.max(baseAdherence - 10, 28),
    },
    {
      day: "D-2",
      weight: Number(
        (
          plan.currentWeightKg +
          (isLosing ? 0.2 : isGaining ? -0.2 : 0)
        ).toFixed(1)
      ),
      adherence: Math.max(baseAdherence - 6, 32),
    },
    {
      day: "D-1",
      weight: Number(
        (
          plan.currentWeightKg +
          (isLosing ? 0.1 : isGaining ? -0.1 : 0)
        ).toFixed(1)
      ),
      adherence: Math.max(baseAdherence - 3, 38),
    },
    {
      day: "Hoje",
      weight: Number(plan.currentWeightKg.toFixed(1)),
      adherence: baseAdherence,
    },
  ];
}