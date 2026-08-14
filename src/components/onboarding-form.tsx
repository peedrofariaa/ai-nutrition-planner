/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { MealPlanResponse, NutritionProfile } from "@/types/nutrition";
import { ApiResponse } from "@/types/api";
import { NutritionChat } from "@/components/nutrition-chat";
import { ChatResponse } from "@/types/chat";
import { applyChatAction } from "@/utils/apply-chat-action";
import { getWeeklyProgress, getWeightProgress } from "@/utils/progress";
import { ProgressChart } from "@/components/progress-chart";
import { generateProgressHistory } from "@/utils/progress-history";
import {
  savePlanToStorage,
  loadPlanFromStorage,
  clearPlanFromStorage,
} from "@/utils/local-storage";

const initialForm: NutritionProfile = {
  age: 25,
  sex: "male",
  weightKg: 75,
  heightCm: 175,
  goal: "gain_muscle",
  activityLevel: "moderate",
  dietaryRestrictions: [],
  dislikedFoods: [],
  mealsPerDay: 4,
};

export function OnboardingForm() {
  const [hasMounted, setHasMounted] = useState(false);
  const [formData, setFormData] = useState<NutritionProfile>(initialForm);
  const [result, setResult] = useState<MealPlanResponse | null>(null);
  const [restrictionsInput, setRestrictionsInput] = useState("");
  const [dislikedFoodsInput, setDislikedFoodsInput] = useState("");
  const [openDay, setOpenDay] = useState<string | null>("Segunda-feira");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setHasMounted(true);

    const savedPlan = loadPlanFromStorage();
    if (savedPlan) {
      setResult(savedPlan);
    }
  }, []);

  useEffect(() => {
    if (!hasMounted) return;

    if (!result) {
      clearPlanFromStorage();
      return;
    }

    savePlanToStorage(result);
  }, [result, hasMounted]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const profile: NutritionProfile = {
        ...formData,
        dietaryRestrictions: restrictionsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
        dislikedFoods: dislikedFoodsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    if (
      !formData.age ||
      !formData.weightKg ||
      !formData.heightCm ||
      !formData.mealsPerDay
    ) {
      setErrorMessage("Preencha idade, peso, altura e número de refeições.");
      return;
    }

    if (formData.age < 12 || formData.age > 100) {
      setErrorMessage("Informe uma idade válida.");
      return;
    }

    if (formData.weightKg < 30 || formData.weightKg > 300) {
      setErrorMessage("Informe um peso válido.");
      return;
    }

    if (formData.heightCm < 120 || formData.heightCm > 230) {
      setErrorMessage("Informe uma altura válida.");
      return;
    }

    if (formData.mealsPerDay < 2 || formData.mealsPerDay > 8) {
      setErrorMessage("Escolha entre 2 e 8 refeições por dia.");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      setResult(null);

      const response = await fetch("/api/meal-plan", {
        method: "POST",
        headers: {
         "Content-Type": "application/json",
      },
        body: JSON.stringify(profile),
      });

      const data: ApiResponse<MealPlanResponse> = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.success ? "Erro inesperado." : data.error);
      }

      setResult(data.data);
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível gerar o plano alimentar."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function toggleMealCompletion(dayName: string, mealName: string, mealTime: string) {
    setResult((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        weekPlan: prev.weekPlan.map((day) => {
          if (day.day !== dayName) return day;

          return {
            ...day,
            meals: day.meals.map((meal) => {
              if (meal.name === mealName && meal.time === mealTime) {
                return {
                  ...meal,
                  completed: !meal.completed,
                };
              }

              return meal;
            }),
          };
        }),
      };
    });
  }

  function handleApplyChatAction(response: ChatResponse) {
    setResult((prev) => {
      if (!prev) return prev;
      return applyChatAction(prev, response.action);
    });
  }

  function handleChange<K extends keyof NutritionProfile>(
    field: K,
    value: NutritionProfile[K]
  ) {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  const weeklyProgress = result ? getWeeklyProgress(result) : null;
  const weightProgress = result ? getWeightProgress(result) : null;
  const progressHistory = result ? generateProgressHistory(result) : [];

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
        <section className="mb-10 rounded-3xl border border-border bg-card p-8">
            <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
                AI nutrition planner
            </span>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                Monte planos alimentares personalizados com estrutura pronta para IA
            </h1>

            <p className="mt-4 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Preencha seus dados, objetivo e preferências alimentares para gerar um
                plano semanal com calorias, macros e refeições sugeridas.
            </p>
            </div>
        </section>
        {errorMessage ? (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        ) : null}     

       <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="grid gap-4">
            <FormField label="Idade">
              <input
                type="number"
                value={formData.age}
                onChange={(e) => handleChange("age", Number(e.target.value))}
                className={inputClassName}
              />
            </FormField>

            <FormField label="Sexo">
              <select
                value={formData.sex}
                onChange={(e) =>
                  handleChange("sex", e.target.value as NutritionProfile["sex"])
                }
                className={inputClassName}
              >
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
              </select>
            </FormField>

            <FormField label="Peso (kg)">
              <input
                type="number"
                value={formData.weightKg}
                onChange={(e) =>
                  handleChange("weightKg", Number(e.target.value))
                }
                className={inputClassName}
              />
            </FormField>

            <FormField label="Altura (cm)">
              <input
                type="number"
                value={formData.heightCm}
                onChange={(e) =>
                  handleChange("heightCm", Number(e.target.value))
                }
                className={inputClassName}
              />
            </FormField>

            <FormField label="Objetivo">
              <select
                value={formData.goal}
                onChange={(e) =>
                  handleChange("goal", e.target.value as NutritionProfile["goal"])
                }
                className={inputClassName}
              >
                <option value="gain_muscle">Ganhar massa</option>
                <option value="lose_fat">Perder gordura</option>
                <option value="maintain">Manter peso</option>
              </select>
            </FormField>

            <FormField label="Nível de atividade">
              <select
                value={formData.activityLevel}
                onChange={(e) =>
                  handleChange(
                    "activityLevel",
                    e.target.value as NutritionProfile["activityLevel"]
                  )
                }
                className={inputClassName}
              >
                <option value="low">Baixo</option>
                <option value="moderate">Moderado</option>
                <option value="high">Alto</option>
              </select>
            </FormField>

            <FormField label="Restrições alimentares (separadas por vírgula)">
              <input
                type="text"
                value={restrictionsInput}
                onChange={(e) => setRestrictionsInput(e.target.value)}
                placeholder="Ex: lactose, glúten"
                className={inputClassName}
              />
            </FormField>

            <FormField label="Alimentos que não gosta (separados por vírgula)">
              <input
                type="text"
                value={dislikedFoodsInput}
                onChange={(e) => setDislikedFoodsInput(e.target.value)}
                placeholder="Ex: fígado, cebola"
                className={inputClassName}
              />
            </FormField>

            <FormField label="Refeições por dia">
              <input
                type="number"
                value={formData.mealsPerDay}
                onChange={(e) =>
                  handleChange("mealsPerDay", Number(e.target.value))
                }
                className={inputClassName}
              />
            </FormField>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 cursor-pointer"
            >
              {isLoading ? "Gerando..." : "Gerar plano"}
            </button>
          </div>
        </form>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-border bg-background/40 p-6">
                <p className="text-sm text-muted-foreground">
                Gerando plano alimentar...
                </p>
            </div>
            ) : !result ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-border bg-background/40 p-6">
              <p className="text-sm text-muted-foreground">
                Seu plano alimentar aparecerá aqui após enviar o formulário.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    Seu plano semanal
                  </h2>

                  <p className="mt-1 max-w-xs text-sm leading-5 text-muted-foreground">
                    Acompanhe suas metas, refeições e progresso.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    clearPlanFromStorage();
                  }}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                >
                  Limpar plano
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Duração</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {result.durationDays} dias
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Meta calórica/dia</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {result.dailyTargetCalories}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Proteínas/dia</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {result.dailyTargetMacros.protein}g
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Carbs/dia</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {result.dailyTargetMacros.carbs}g
                  </p>
                </div>
              </div>

              {weeklyProgress && weightProgress ? (
                <section className="mt-6 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-sm text-muted-foreground">Progresso semanal</p>
                    <p className="mt-2 text-2xl font-semibold">
                      {weeklyProgress.percentage}%
                    </p>

                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-foreground transition-all"
                        style={{ width: `${weeklyProgress.percentage}%` }}
                      />
                    </div>

                    <p className="mt-3 text-sm text-muted-foreground">
                      {weeklyProgress.completedMeals} de {weeklyProgress.totalMeals} refeições concluídas
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-sm text-muted-foreground">Peso atual</p>
                    <p className="mt-2 text-2xl font-semibold">
                      {weightProgress.currentWeightKg} kg
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Meta: {weightProgress.targetWeightKg} kg
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="text-sm text-muted-foreground">Objetivo de peso</p>
                    <p className="mt-2 text-2xl font-semibold">
                      {weightProgress.direction === "gain"
                        ? "Ganhar peso"
                        : weightProgress.direction === "lose"
                        ? "Perder peso"
                        : "Manter peso"}
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Diferença restante: {weightProgress.difference} kg
                    </p>
                  </div>
                </section>
              ) : null}

              {result ? <ProgressChart data={progressHistory} /> : null}

              <div className="mt-6 grid gap-4">
                {result.weekPlan.map((dayPlan) => {
                    const isOpen = openDay === dayPlan.day;

                    return (
                    <article
                        key={dayPlan.day}
                        className="overflow-hidden rounded-2xl border border-border bg-background"
                    >
                        <button
                            type="button"
                            onClick={() =>
                                setOpenDay((prev) => (prev === dayPlan.day ? null : dayPlan.day))
                            }
                            className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-muted/40 cursor-pointer"
                            >
                        <div>
                            <h3 className="text-base font-semibold">{dayPlan.day}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                            {dayPlan.totalCalories} kcal · P: {dayPlan.macros.protein}g · C:{" "}
                            {dayPlan.macros.carbs}g · G: {dayPlan.macros.fats}g
                            </p>
                        </div>

                        <span className="text-xl text-muted-foreground">
                            {isOpen ? "−" : "+"}
                        </span>
                        </button>

                        {isOpen ? (
                        <div className="border-t border-border px-4 py-4">
                            <div className="grid gap-3">
                            {dayPlan.meals.map((meal) => (
                                <div
                                key={`${dayPlan.day}-${meal.name}-${meal.time}`}
                                className="rounded-xl border border-border bg-card p-4"
                                >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => toggleMealCompletion(dayPlan.day, meal.name, meal.time)}
                                      className={`flex h-5 w-5 items-center justify-center rounded-md border text-xs transition ${
                                        meal.completed
                                          ? "border-foreground bg-foreground text-background"
                                          : "border-border bg-background text-transparent"
                                      }`}
                                      aria-label={
                                        meal.completed
                                          ? `Desmarcar ${meal.name}`
                                          : `Marcar ${meal.name} como concluída`
                                      }
                                    >
                                      ✓
                                    </button>

                                    <h4
                                      className={`text-sm font-semibold ${
                                        meal.completed ? "line-through opacity-60" : ""
                                      }`}
                                    >
                                      {meal.name}
                                    </h4>
                                  </div>

                                  <span className="text-sm text-muted-foreground">{meal.time}</span>
                                </div>

                                <p
                                  className={`mt-2 text-sm text-muted-foreground ${
                                    meal.completed ? "line-through opacity-60" : ""
                                  }`}
                                >
                                  {meal.foods.join(", ")}
                                </p>

                                <p className="mt-3 text-sm">
                                    {meal.calories} kcal · P: {meal.protein}g · C:{" "}
                                    {meal.carbs}g · G: {meal.fats}g
                                </p>
                                </div>
                            ))}
                            </div>
                        </div>
                        ) : null}
                    </article>
                    );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-border bg-background p-4">
                <h3 className="text-base font-semibold">Lista de compras</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {result.shoppingList.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>

        {result ? (
            <>
                <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="fixed bottom-6 right-6 z-40 inline-flex h-12 items-center justify-center rounded-full cursor-pointer border border-border bg-foreground px-5 text-sm font-medium text-background shadow-xl transition hover:scale-[1.02] hover:opacity-90"
                >
                Abrir chat
                </button>

                {isChatOpen ? (
                <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
                    <div className="h-full w-full max-w-md border-l border-border bg-background p-4 shadow-2xl">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                        <h3 className="text-lg font-semibold">Nutri AI Chat</h3>
                        <p className="text-sm text-muted-foreground">
                            Ajuste seu plano por conversa
                        </p>
                        </div>

                        <button
                        type="button"
                        onClick={() => setIsChatOpen(false)}
                        className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted"
                        >
                        Fechar
                        </button>
                    </div>

                    <NutritionChat currentGoal={formData.goal} onApplyAction={handleApplyChatAction} />
                    </div>
                </div>
                ) : null}
            </>
          ) : null} 
      </div>
    </main>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

const inputClassName =
  "h-11 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground";