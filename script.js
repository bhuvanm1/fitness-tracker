// Workout tracking and storage
const workoutForm = document.getElementById("workout-form");
const workoutTableBody = document.querySelector("#workout-table tbody");
const clearWorkoutsBtn = document.getElementById("clear-workouts");

const nutritionForm = document.getElementById("nutrition-form");
const resetNutritionBtn = document.getElementById("reset-nutrition");
const nutritionResults = document.getElementById("nutrition-results");

const caloriesTargetEl = document.getElementById("calories-target");
const goalLabelEl = document.getElementById("goal-label");
const proteinGramsEl = document.getElementById("protein-grams");
const carbGramsEl = document.getElementById("carb-grams");
const fatGramsEl = document.getElementById("fat-grams");
const dietSuggestionsEl = document.getElementById("diet-suggestions");

const volumeChartEl = document.getElementById("volume-chart");
const statWorkoutsEl = document.getElementById("stat-workouts");
const statSetsEl = document.getElementById("stat-sets");
const statFavoriteEl = document.getElementById("stat-favorite");
const muscleGroupSelect = document.getElementById("muscle-group");
const selectedMuscleLabel = document.getElementById("selected-muscle-label");
const workoutSuggestionsEl = document.getElementById("workout-suggestions");

const navPills = document.querySelectorAll(".nav-pill");
const sections = {
  workouts: document.getElementById("workouts-section"),
  nutrition: document.getElementById("nutrition-section"),
  overview: document.getElementById("overview-section"),
};

function saveWorkouts(workouts) {
  try {
    localStorage.setItem("fatfit_workouts", JSON.stringify(workouts));
  } catch {
    // ignore storage errors
  }
}

function loadWorkouts() {
  try {
    const raw =
      localStorage.getItem("fatfit_workouts") ??
      localStorage.getItem("vibrantfit_workouts");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

let workouts = loadWorkouts();
const workoutSuggestionMap = {
  Chest: ["Barbell Bench Press", "Incline Dumbbell Press", "Cable Fly"],
  Back: ["Lat Pulldown", "Barbell Row", "Seated Cable Row"],
  Shoulders: ["Overhead Press", "Lateral Raise", "Rear Delt Fly"],
  Arms: ["Barbell Curl", "Tricep Pushdown", "Hammer Curl"],
  Legs: ["Barbell Squat", "Romanian Deadlift", "Walking Lunges"],
  Core: ["Plank", "Hanging Leg Raise", "Cable Crunch"],
  "Full Body": ["Deadlift", "Thrusters", "Burpees"],
};

function renderWorkouts() {
  workoutTableBody.innerHTML = "";
  if (!workouts.length) {
    const emptyRow = document.createElement("tr");
    emptyRow.innerHTML =
      '<td colspan="8">No workouts yet. Add your first workout above.</td>';
    workoutTableBody.appendChild(emptyRow);
    updateOverview();
    return;
  }

  workouts.forEach((w, index) => {
    const tr = document.createElement("tr");

    const volume = w.weight && w.reps && w.sets ? w.weight * w.reps * w.sets : 0;
    const volumeLabel = volume ? `${volume.toFixed(0)} kg` : "—";

    tr.innerHTML = `
      <td>${w.date}</td>
      <td>
        <span class="chip-muscle">
          <span class="chip-muscle-dot"></span>
          ${w.muscle}
        </span>
      </td>
      <td>${w.exercise}</td>
      <td>${w.sets} × ${w.reps}</td>
      <td>${w.weight ? w.weight + " kg" : "—"}</td>
      <td><span class="badge-volume">${volumeLabel}</span></td>
      <td>${w.notes || ""}</td>
      <td>
        <button class="chip-delete" data-index="${index}" title="Delete workout">×</button>
      </td>
    `;

    workoutTableBody.appendChild(tr);
  });

  updateOverview();
}

function renderWorkoutSuggestions(muscle) {
  const list = workoutSuggestionMap[muscle] || [];
  selectedMuscleLabel.textContent = muscle || "Choose one";
  workoutSuggestionsEl.innerHTML = "";

  if (!list.length) {
    const li = document.createElement("li");
    li.textContent = "Select a muscle group to see suggested exercises.";
    workoutSuggestionsEl.appendChild(li);
    return;
  }

  list.forEach((exercise, idx) => {
    const li = document.createElement("li");
    li.textContent = `${idx + 1}. ${exercise}`;
    workoutSuggestionsEl.appendChild(li);
  });
}

function updateOverview() {
  const now = new Date();
  const sevenDaysAgo = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 6
  );

  const recent = workouts.filter((w) => {
    const d = new Date(w.date);
    return d >= sevenDaysAgo && d <= now;
  });

  const muscleVolume = {};
  let totalSets = 0;

  recent.forEach((w) => {
    const volume =
      w.weight && w.reps && w.sets ? w.weight * w.reps * w.sets : w.sets * w.reps;
    const key = w.muscle || "Other";
    muscleVolume[key] = (muscleVolume[key] || 0) + (volume || 0);
    totalSets += w.sets || 0;
  });

  volumeChartEl.innerHTML = "";
  const entries = Object.entries(muscleVolume).sort((a, b) => b[1] - a[1]);

  entries.forEach(([muscle, vol], idx) => {
    const chip = document.createElement("div");
    chip.className = "chip-cloud-item";
    const pct =
      entries[0][1] > 0 ? Math.round((vol / entries[0][1]) * 100) : 0;
    chip.style.opacity = 0.9 - idx * 0.05;
    chip.innerHTML = `<span>${muscle}</span><span>${Math.round(
      vol
    )} volume • ${pct}%</span>`;
    volumeChartEl.appendChild(chip);
  });

  statWorkoutsEl.textContent = recent.length;
  statSetsEl.textContent = totalSets;
  statFavoriteEl.textContent = entries[0]?.[0] || "—";
}

workoutForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  const date = document.getElementById("workout-date").value;
  const muscle = document.getElementById("muscle-group").value;
  const exercise = document.getElementById("exercise-name").value.trim();
  const sets = Number(document.getElementById("sets").value || 0);
  const reps = Number(document.getElementById("reps").value || 0);
  const weight = Number(document.getElementById("weight").value || 0);
  const notes = document.getElementById("notes").value.trim();

  if (!date || !muscle || !exercise || !sets || !reps) {
    return;
  }

  workouts.push({
    date,
    muscle,
    exercise,
    sets,
    reps,
    weight: weight || null,
    notes,
  });

  saveWorkouts(workouts);
  renderWorkouts();
  workoutForm.reset();

  const dateInput = document.getElementById("workout-date");
  dateInput.valueAsDate = new Date();
  renderWorkoutSuggestions("");
});

clearWorkoutsBtn?.addEventListener("click", () => {
  if (!workouts.length) return;
  const ok = confirm("Clear all saved workouts?");
  if (!ok) return;
  workouts = [];
  saveWorkouts(workouts);
  renderWorkouts();
});

workoutTableBody?.addEventListener("click", (e) => {
  const target = e.target;
  if (target.matches(".chip-delete")) {
    const index = Number(target.dataset.index);
    workouts.splice(index, 1);
    saveWorkouts(workouts);
    renderWorkouts();
  }
});

muscleGroupSelect?.addEventListener("change", (e) => {
  renderWorkoutSuggestions(e.target.value);
});

function clamp(num, min, max) {
  return Math.min(Math.max(num, min), max);
}

function calculateBMR({ gender, weight, height, age }) {
  if (gender === "female") {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return 10 * weight + 6.25 * height - 5 * age + 5;
}

function generateDietSuggestions(goal) {
  if (goal === "fat_loss") {
    return [
      "Focus on lean protein (chicken breast, fish, egg whites, Greek yogurt).",
      "Fill half your plate with colorful veggies to stay full on fewer calories.",
      "Choose slow carbs (oats, quinoa, brown rice, sweet potato) and avoid sugary drinks.",
      "Use healthy fats in small amounts (olive oil, nuts, seeds, avocado).",
    ];
  }
  if (goal === "maintain") {
    return [
      "Keep all main meals balanced: protein + complex carbs + colorful veggies.",
      "Aim for 3 main meals and 1–2 light snacks to keep energy stable.",
      "Stay hydrated and keep an eye on hidden liquid calories.",
      "Try to keep weekend eating similar to weekdays to stay consistent.",
    ];
  }
  if (goal === "gain") {
    return [
      "Add calorie-dense but clean foods (nut butters, trail mix, whole eggs, dairy).",
      "Increase carbs around your workouts (rice, pasta, oats, potatoes).",
      "Split food into 4–5 meals so you can eat more without feeling stuffed.",
      "Keep protein high to support muscle growth (chicken, paneer, tofu, whey).",
    ];
  }
  return [];
}

nutritionForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  const gender = document.getElementById("gender").value;
  const age = Number(document.getElementById("age").value || 0);
  const weight = Number(document.getElementById("weight-input").value || 0);
  const height = Number(document.getElementById("height").value || 0);
  const activity = Number(document.getElementById("activity").value || 0);
  const goal = document.getElementById("goal").value;

  if (!gender || !age || !weight || !height || !activity || !goal) return;

  const bmr = calculateBMR({ gender, weight, height, age });
  let calories = bmr * activity;

  if (goal === "fat_loss") calories -= 400;
  if (goal === "gain") calories += 300;

  calories = clamp(calories, 1200, 5000);

  const proteinPerKg =
    goal === "gain" ? 2.0 : goal === "fat_loss" ? 1.8 : 1.6;
  const protein = clamp(weight * proteinPerKg, 60, 240);

  const fatCalories = calories * 0.25;
  const fats = fatCalories / 9;

  const remainingCalories = calories - (protein * 4 + fats * 9);
  const carbs = remainingCalories > 0 ? remainingCalories / 4 : 0;

  caloriesTargetEl.textContent = Math.round(calories);
  proteinGramsEl.textContent = `${Math.round(protein)} g`;
  carbGramsEl.textContent = `${Math.round(carbs)} g`;
  fatGramsEl.textContent = `${Math.round(fats)} g`;

  const goalLabelMap = {
    fat_loss: "Fat loss: gentle calorie deficit with high protein.",
    maintain: "Maintenance: keep weight stable with balanced macros.",
    gain: "Lean gain: small surplus for muscle growth.",
  };
  goalLabelEl.textContent = goalLabelMap[goal] || "";

  dietSuggestionsEl.innerHTML = "";
  generateDietSuggestions(goal).forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    dietSuggestionsEl.appendChild(li);
  });

  nutritionResults.classList.remove("hidden");
});

resetNutritionBtn?.addEventListener("click", () => {
  nutritionForm.reset();
  nutritionResults.classList.add("hidden");
});

navPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    navPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");

    const section = pill.dataset.section;
    Object.entries(sections).forEach(([key, el]) => {
      el.style.display = key === section ? "flex" : "none";
    });
  });
});

Object.entries(sections).forEach(([key, el]) => {
  el.style.display = key === "workouts" ? "flex" : "none";
});

const workoutDateInput = document.getElementById("workout-date");
if (workoutDateInput && !workoutDateInput.value) {
  workoutDateInput.valueAsDate = new Date();
}

renderWorkouts();
renderWorkoutSuggestions("");

