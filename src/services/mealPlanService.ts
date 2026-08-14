import { generateMockMealPlan } from "@/services/mockMealPlan";
import { MealPlanResponse, NutritionProfile } from "@/types/nutrition";

export async function generateMealPlan(
  profile: NutritionProfile
): Promise<MealPlanResponse> {
  const hasOpenAIKey = !!process.env.OPENAI_API_KEY;

  if (!hasOpenAIKey) {
    return generateMockMealPlan(profile);
  }

  // Futuramente: trocar por chamada real da OpenAI
  return generateMockMealPlan(profile);
}