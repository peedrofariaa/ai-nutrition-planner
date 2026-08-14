import { ChatAction } from "@/types/chat";
import { MealPlanResponse } from "@/types/nutrition";

export function applyChatAction(
  plan: MealPlanResponse,
  action: ChatAction
): MealPlanResponse {
  if (action.type === "none") {
    return plan;
  }

  const updatedWeekPlan = plan.weekPlan.map((day) => {
    const updatedMeals = day.meals.map((meal) => {
      let updatedFoods = [...meal.foods];

      if (action.type === "replace_protein") {
        updatedFoods = updatedFoods.map((food) =>
          food.toLowerCase().includes(action.from)
            ? food.replace(/frango/gi, action.to)
            : food
        );
      }

      if (action.type === "make_breakfast_practical" && meal.name === "Café da manhã") {
        updatedFoods = ["Iogurte natural", "Aveia", "Banana", "Whey"];
      }

      if (action.type === "make_plan_cheaper") {
        updatedFoods = updatedFoods.map((food) => {
          if (food.toLowerCase().includes("patinho")) return "150g de frango";
          if (food.toLowerCase().includes("iogurte")) return "2 ovos cozidos";
          if (food.toLowerCase().includes("morango")) return "banana";
          return food;
        });
      }

      if (action.type === "remove_whey") {
        updatedFoods = updatedFoods.map((food) =>
          food.toLowerCase().includes("whey") ? "2 ovos cozidos" : food
        );
      }

      return {
        ...meal,
        foods: updatedFoods,
      };
    });

    return {
      ...day,
      meals: updatedMeals,
    };
  });

  return {
    ...plan,
    weekPlan: updatedWeekPlan,
  };
}