export type SportsGoal = "emagrecimento" | "hipertrofia" | "definição" | "manutenção";

export interface UserFormData {
  name: string;
  age: string;
  sex: "Masculino" | "Feminino";
  height: string; // cm
  weight: string; // kg
  goal: SportsGoal;
  frequency: string; // times/week
  duration: string; // minutes
  dietaryRestrictions: string;
  allergies: string;
  preferences: string;
  activityLevel?: string;    // "sedentario" | "leve" | "moderado" | "intenso" | "atleta"
  mealsCount?: string;       // "3" | "4" | "5" | "6"
  supplements?: string[];    // Array of selected supplements
  targetWeight?: string;     // kg
}

export interface WeightLog {
  id: string;
  date: string;
  weight: number;
  feeling: "excelente" | "bem" | "cansado" | "fadigado";
  chest?: string;
  waist?: string;
  arms?: string;
  notes?: string;
}

export interface TrackingData {
  targetWeight: number;
  weightHistory: WeightLog[];
  waterIntakeToday: number; // in ml
  waterGoalMl: number;
  currentStreakDays: number;
  completedMeals: string[]; // List of meal index or food name checked off for the day
  habitsChecked: string[]; // e.g. "treino", "cardio", "dormiu_bem", "suplementou"
}

export interface CalculatedMetrics {
  imc: number;
  imcClassification: string;
  bmr: number;
  tdee: number;
  targetCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  hydrationLiters: string;
}

export interface MealRecipe {
  mealName: string;
  recipeName: string;
  ingredients: string[];
  instructions: string;
  calories: number;
  protein: number;
}

export interface ExerciseSuggestion {
  name: string;
  sets: string;
  reps: string;
  restSec?: number;
}

export interface WeeklyDayPlan {
  day: string;
  workoutFocus: string;
  exercises: ExerciseSuggestion[];
  dietaryPlan: MealRecipe[];
}

export interface NutritionPlanResponse {
  bmiExplanation: string;
  nutritionalStrategyExplanation: string;
  trainingSplitName: string;
  trainingSplitDescription: string;
  weeklyPlan: WeeklyDayPlan[];
  cardioSuggestion: string;
  restRecommendations: string;
  hydration: string;
  extraTips: string[];
}

export interface ApiResponseData {
  success: boolean;
  data: {
    inputs: UserFormData;
    calculated: CalculatedMetrics;
    aiResponse: NutritionPlanResponse;
  };
}
