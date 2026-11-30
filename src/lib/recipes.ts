import type { Recipe } from "./types";

export const RECIPE_BOOK: Recipe[] = [
  { id: "r1", name: "Garlic Pasta", ingredients: ["pasta", "garlic", "olive oil", "parmesan"], minutes: 20 },
  { id: "r2", name: "Veggie Stir-Fry", ingredients: ["rice", "soy sauce", "bell pepper", "onion", "garlic"], minutes: 25 },
  { id: "r3", name: "Omelette", ingredients: ["eggs", "cheese", "onion", "butter"], minutes: 10 },
  { id: "r4", name: "Chicken & Rice Bowl", ingredients: ["chicken", "rice", "soy sauce", "garlic"], minutes: 30 },
  { id: "r5", name: "Tomato Soup", ingredients: ["tomato", "onion", "garlic", "stock"], minutes: 25 },
  { id: "r6", name: "Greek Salad", ingredients: ["tomato", "cucumber", "feta", "olive oil", "onion"], minutes: 10 },
  { id: "r7", name: "Tuna Sandwich", ingredients: ["tuna", "bread", "mayo", "lettuce"], minutes: 8 },
  { id: "r8", name: "Beef Tacos", ingredients: ["beef", "tortilla", "cheese", "onion", "tomato"], minutes: 25 },
  { id: "r9", name: "Lentil Curry", ingredients: ["lentils", "onion", "garlic", "coconut milk", "rice"], minutes: 35 },
  { id: "r10", name: "Banana Pancakes", ingredients: ["flour", "eggs", "milk", "banana", "butter"], minutes: 15 },
];

export function matchRecipes(pantryNames: string[]) {
  const normalized = pantryNames.map((n) => n.toLowerCase());
  return RECIPE_BOOK.map((recipe) => {
    const have = recipe.ingredients.filter((ing) =>
      normalized.some((p) => p.includes(ing) || ing.includes(p))
    );
    return { recipe, have: have.length, total: recipe.ingredients.length, missing: recipe.ingredients.filter((i) => !have.includes(i)) };
  })
    .filter((m) => m.have > 0)
    .sort((a, b) => b.have / b.total - a.have / a.total);
}
