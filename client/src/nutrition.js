// FDA Daily Values for a 2,000-calorie diet, in grams.
// FDA guide: 5% Daily Value or less is low, 20% or more is high.
// highColor: Bootstrap colour for the "High" badge
//   danger  = eat less of this, warning = watch it, success = usually fine.
const NUTRIENTS = [
  { key: "totalFat", label: "Total Fat", dailyValue: 78, highColor: "danger" },
  { key: "saturatedFat", label: "Saturated Fat", dailyValue: 20, highColor: "danger", indent: true },
  // Trans fat has no Daily Value; the FDA says keep it as low as possible.
  { key: "transFat", label: "Trans Fat", dailyValue: null, highColor: "danger", indent: true },
  { key: "carbohydrate", label: "Total Carbohydrate", dailyValue: 275, highColor: "warning" },
  { key: "protein", label: "Protein", dailyValue: 50, highColor: "success" },
];

const HIGH_PERCENT = 20;

// Add up calories and every nutrient for a list of foods.
function sumNutrition(foods) {
  const total = { calories: 0 };
  for (const nutrient of NUTRIENTS) {
    total[nutrient.key] = 0;
  }
  for (const food of foods) {
    total.calories += food.calories;
    for (const nutrient of NUTRIENTS) {
      total[nutrient.key] += food[nutrient.key];
    }
  }
  return total;
}

// Percent of the Daily Value, rounded. null when there is no Daily Value.
function percentDV(nutrient, amount) {
  if (nutrient.dailyValue === null) {
    return null;
  }
  return Math.round((amount / nutrient.dailyValue) * 100);
}

function isHigh(nutrient, amount) {
  if (nutrient.dailyValue === null) {
    return amount > 0;
  }
  return percentDV(nutrient, amount) >= HIGH_PERCENT;
}

// One decimal place: 5.73 → 5.7, and hides tiny float errors like 0.30000000000000004.
function formatGrams(amount) {
  return Math.round(amount * 10) / 10;
}

export { NUTRIENTS, sumNutrition, percentDV, isHigh, formatGrams };
