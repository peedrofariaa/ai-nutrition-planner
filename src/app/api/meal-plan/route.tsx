import { NextResponse } from "next/server";
import { NutritionProfile, MealPlanResponse } from "@/types/nutrition";
import { ApiResponse } from "@/types/api";
import { generateMealPlan } from "@/services/mealPlanService";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as NutritionProfile;

    const mealPlan = await generateMealPlan(body);

    return NextResponse.json<ApiResponse<MealPlanResponse>>({
      success: true,
      data: mealPlan,
      message: "Plano gerado com sucesso.",
    });
  } catch (error) {
    console.error("meal-plan route error:", error);

    return NextResponse.json<ApiResponse<never>>(
      {
        success: false,
        error: "Erro ao gerar plano alimentar.",
      },
      { status: 500 }
    );
  }
}