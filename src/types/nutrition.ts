export type Goal = "lose_fat" | "gain_muscle" | "maintain";
export type Sex = "male" | "female";
export type ActivityLevel = "low" | "moderate" | "high";

export type NutritionProfile = {
  age: number;
  sex: Sex;
  weightKg: number;
  heightCm: number;
  goal: Goal;
  activityLevel: ActivityLevel;
  dietaryRestrictions: string[];
  dislikedFoods: string[];
  mealsPerDay: number;
};

export type Meal = {
  name: string;
  time: string;
  foods: string[];
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  completed?: boolean;
};

export type DailyPlan = {
  day: string;
  totalCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fats: number;
  };
  meals: Meal[];
};

export type MealPlanResponse = {
  durationDays: number;
  dailyTargetCalories: number;
  dailyTargetMacros: {
    protein: number;
    carbs: number;
    fats: number;
  };
  currentWeightKg: number;
  targetWeightKg: number;
  weekPlan: DailyPlan[];
  shoppingList: string[];
  notes: string[];
};