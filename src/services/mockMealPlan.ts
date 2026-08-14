import { MealPlanResponse, NutritionProfile } from "@/types/nutrition";

const weekDays = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

export function generateMockMealPlan(
  profile: NutritionProfile
): MealPlanResponse {
  const baseCalories =
    profile.goal === "gain_muscle"
      ? 2800
      : profile.goal === "lose_fat"
      ? 1900
      : 2300;

  const protein =
    profile.goal === "gain_muscle"
      ? 180
      : profile.goal === "lose_fat"
      ? 150
      : 160;

  const carbs =
    profile.goal === "gain_muscle"
      ? 320
      : profile.goal === "lose_fat"
      ? 180
      : 250;

  const fats =
    profile.goal === "gain_muscle"
      ? 80
      : profile.goal === "lose_fat"
      ? 65
      : 70;

  const targetWeightKg =
    profile.goal === "gain_muscle"
      ? profile.weightKg + 3
      : profile.goal === "lose_fat"
      ? profile.weightKg - 4
      : profile.weightKg;

  const weekPlan = weekDays.map((day, index) => ({
    day,
    totalCalories: baseCalories + (index % 2 === 0 ? 50 : -50),
    macros: {
      protein,
      carbs: carbs + (index % 2 === 0 ? 10 : -10),
      fats,
    },
    meals: [
      {
        name: "Café da manhã",
        time: "07:30",
        foods:
          index % 2 === 0
            ? ["3 ovos", "2 fatias de pão integral", "1 banana"]
            : ["iogurte natural", "aveia", "morango", "1 scoop de whey"],
        calories: 500,
        protein: 30,
        carbs: 45,
        fats: 18,
        completed: false,
      },
      {
        name: "Almoço",
        time: "12:30",
        foods:
          index % 2 === 0
            ? ["150g de frango", "120g de arroz", "feijão", "salada"]
            : ["180g de patinho", "100g de batata-doce", "legumes"],
        calories: 700,
        protein: 45,
        carbs: 70,
        fats: 20,
        completed: false,
      },
      {
        name: "Lanche",
        time: "16:30",
        foods:
          index % 2 === 0
            ? ["banana", "pasta de amendoim", "whey com água"]
            : ["sanduíche integral com frango desfiado", "maçã"],
        calories: 400,
        protein: 28,
        carbs: 35,
        fats: 12,
        completed: false,
      },
      {
        name: "Jantar",
        time: "20:00",
        foods:
          index % 2 === 0
            ? ["180g de carne magra", "arroz", "legumes refogados"]
            : ["150g de frango", "purê de batata", "brócolis"],
        calories: 720,
        protein: 48,
        carbs: 60,
        fats: 22,
        completed: false,
      },
    ],
  }));

  return {
    durationDays: 7,
    dailyTargetCalories: baseCalories,
    dailyTargetMacros: {
      protein,
      carbs,
      fats,
    },
    currentWeightKg: profile.weightKg,
    targetWeightKg,
    weekPlan,
    shoppingList: [
      "Ovos",
      "Pão integral",
      "Banana",
      "Frango",
      "Patinho",
      "Arroz",
      "Batata-doce",
      "Aveia",
      "Iogurte natural",
      "Whey protein",
      "Feijão",
      "Legumes",
      "Brócolis",
      "Pasta de amendoim",
      "Maçã",
      "Morango",
    ],
    notes: [
      `Plano semanal gerado para objetivo: ${profile.goal}`,
      "Beber pelo menos 2,5L de água por dia.",
      "Distribuir proteína em todas as refeições.",
      "Ajustar quantidades conforme fome, treino e evolução.",
    ],
  };
}