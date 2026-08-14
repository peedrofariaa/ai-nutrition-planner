import { MealPlanResponse } from "@/types/nutrition";

export function getWeeklyProgress(plan: MealPlanResponse) {
  const allMeals = plan.weekPlan.flatMap((day) => day.meals);
  const completedMeals = allMeals.filter((meal) => meal.completed).length;
  const totalMeals = allMeals.length;
  const percentage = totalMeals === 0 ? 0 : Math.round((completedMeals / totalMeals) * 100);

  return {
    completedMeals,
    totalMeals,
    percentage,
  };
}

export function getWeightProgress(plan: MealPlanResponse) {
  const { currentWeightKg, targetWeightKg } = plan;

  const difference = Math.abs(targetWeightKg - currentWeightKg);

  return {
    currentWeightKg,
    targetWeightKg,
    difference,
    direction:
      targetWeightKg > currentWeightKg
        ? "gain"
        : targetWeightKg < currentWeightKg
        ? "lose"
        : "maintain",
  };
}