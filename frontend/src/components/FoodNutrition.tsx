import React, { useState } from 'react';
import { 
  Apple, 
  Sparkles, 
  ShieldAlert, 
  BookOpen, 
  Plus, 
  UtensilsCrossed 
} from 'lucide-react';

interface FoodItem {
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export const FoodNutrition: React.FC = () => {
  const [dietaryGoal, setDietaryGoal] = useState<'Diabetic' | 'Hypertension' | 'Fitness' | 'General'>('General');
  
  // Custom meals logger
  const [loggedMeals, setLoggedMeals] = useState<Array<{ type: string; food: string; calories: number }>>([
    { type: 'Breakfast', food: 'Oatmeal with Almond Milk and Berries', calories: 320 },
    { type: 'Lunch', food: 'Grilled Chicken Salad with Vinaigrette', calories: 480 },
  ]);

  const [customFood, setCustomFood] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [mealType, setMealType] = useState('Breakfast');

  const handleLogMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFood || !customCalories) return;

    setLoggedMeals([
      ...loggedMeals,
      { type: mealType, food: customFood, calories: Number(customCalories) }
    ]);
    setCustomFood('');
    setCustomCalories('');
  };

  // Recommendations database depending on selected dietaryGoal
  const recommendations = {
    General: {
      breakfast: 'Avocado Toast with 2 Poached Eggs (350 kcal)',
      lunch: 'Quinoa Bowl with Salmon and Avocado (520 kcal)',
      dinner: 'Steamed Chicken Breast with Broccoli and Sweet Potato (480 kcal)',
      tips: 'Ensure you hydrate with at least 2.5L water daily. Include leafy greens in at least two meals.'
    },
    Diabetic: {
      breakfast: 'Spinach and Mushroom Omelet with 1 slice Whole-Grain Toast (280 kcal)',
      lunch: 'Turkey Wrap in Lettuce with Hummus and Cucumber (380 kcal)',
      dinner: 'Baked Cod with Quinoa and Roasted Asparagus (410 kcal)',
      tips: 'Monitor glycemic response. Avoid processed carbohydrates and refined sugars completely.'
    },
    Hypertension: {
      breakfast: 'Greek Yogurt with Banana Slices and Unsalted Chia Seeds (310 kcal)',
      lunch: 'Lentil Soup with Roasted Beet Salad and Olive Oil dressing (400 kcal)',
      dinner: 'Grilled Turkey Cutlet with Brown Rice and Sautéed Kale (490 kcal)',
      tips: 'Ensure sodium intake remains under 1,500mg daily. Use herbs like garlic/rosemary instead of salt.'
    },
    Fitness: {
      breakfast: 'Protein Oatmeal with Whey, Peanut Butter, and Banana (510 kcal)',
      lunch: 'Lean Ground Beef with White Rice and Green Beans (650 kcal)',
      dinner: 'Baked Salmon with Sweet Potato and Asparagus (580 kcal)',
      tips: 'Maintain 1.8g protein per kg weight. Time carbohydrate intake around active workout windows.'
    }
  };

  const activeRec = recommendations[dietaryGoal];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Nutrition & Food Advisor</h1>
        <p className="text-gray-400 mt-1">Get personalised health-specific diet recommendations and prevent dangerous food-medication interactions.</p>
      </div>

      {/* Critical Drug-Food Interactions Warn Block */}
      <div className="glass-panel p-5 rounded-2xl border border-red-500/20 bg-red-950/20 flex gap-4 items-start">
        <div className="p-2.5 bg-red-500/10 text-red-500 rounded-xl shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-red-400">Critical Medication & Food Contraindications</h4>
          <ul className="text-xs text-gray-350 list-disc pl-4 space-y-1 mt-1 leading-relaxed">
            <li><strong>Atorvastatin / Lipitor</strong>: Do not consume grapefruit juice as it increases drug concentration levels.</li>
            <li><strong>Lisinopril / ACE Inhibitors</strong>: Avoid potassium-rich salt substitutes or excessive bananas/leafy greens.</li>
            <li><strong>Warfarin / Blood Thinners</strong>: Maintain strict consistent intake of Vitamin K (kale, spinach) to avoid clotting shifts.</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Diet Advisor & Recommendations */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5 space-y-5">
          <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Apple className="w-5 h-5 text-brand-400" /> Meal Planner
            </h3>
            <select
              value={dietaryGoal}
              onChange={e => setDietaryGoal(e.target.value as any)}
              className="rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
            >
              <option value="General">General Wellness</option>
              <option value="Diabetic">Diabetic Friendly</option>
              <option value="Hypertension">Low Sodium (Hypertension)</option>
              <option value="Fitness">High Protein (Fitness)</option>
            </select>
          </div>

          <div className="space-y-3.5">
            <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1.5">
              <span className="font-bold text-brand-400 uppercase tracking-wide block text-[10px]">Recommended Breakfast</span>
              <p className="text-white text-sm font-medium">{activeRec.breakfast}</p>
            </div>

            <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1.5">
              <span className="font-bold text-brand-400 uppercase tracking-wide block text-[10px]">Recommended Lunch</span>
              <p className="text-white text-sm font-medium">{activeRec.lunch}</p>
            </div>

            <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1.5">
              <span className="font-bold text-brand-400 uppercase tracking-wide block text-[10px]">Recommended Dinner</span>
              <p className="text-white text-sm font-medium">{activeRec.dinner}</p>
            </div>

            <div className="p-4 bg-brand-500/5 border border-brand-500/10 rounded-xl text-xs space-y-1 flex gap-3 items-start">
              <Sparkles className="w-4 h-4 text-brand-400 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <span className="font-bold text-white uppercase tracking-wide block text-[10px] mb-0.5">AI Nutritionist Guideline</span>
                <p className="text-gray-300 leading-relaxed font-medium">{activeRec.tips}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Meal Tracker Logger */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4 h-fit">
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-brand-400" /> Log Food Calories
          </h3>

          <form onSubmit={handleLogMeal} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Meal Type</label>
              <select
                value={mealType}
                onChange={e => setMealType(e.target.value)}
                className="mt-1 block w-full rounded-xl bg-slate-900 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
              >
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
                <option>Snack</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Food Description</label>
              <input
                type="text"
                required
                placeholder="e.g. Scrambled eggs"
                value={customFood}
                onChange={e => setCustomFood(e.target.value)}
                className="mt-1 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Calories (kcal)</label>
              <input
                type="number"
                required
                placeholder="e.g. 240"
                value={customCalories}
                onChange={e => setCustomCalories(e.target.value)}
                className="mt-1 block w-full rounded-xl bg-white/5 border border-white/10 text-white px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs shadow-md transition-colors"
            >
              Add Meal Log
            </button>
          </form>

          {/* Log History */}
          <div className="border-t border-white/5 pt-4 space-y-2 max-h-56 overflow-y-auto pr-1">
            {loggedMeals.map((m, idx) => (
              <div key={idx} className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-[10px] flex justify-between">
                <div>
                  <span className="font-semibold text-brand-400 uppercase block">{m.type}</span>
                  <span className="text-white text-xs">{m.food}</span>
                </div>
                <span className="text-gray-400 font-bold self-center shrink-0 ml-2">{m.calories} kcal</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
