ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "very_active": 1.9,
}


def calculate_bmr(weight_kg: float, height_m: float, age: int | None, gender: str | None) -> float | None:
    if not age or not gender:
        return None
    height_cm = height_m * 100
    g = gender.lower()
    if g == "male":
        return round((10 * weight_kg) + (6.25 * height_cm) - (5 * age) + 5, 1)
    elif g == "female":
        return round((10 * weight_kg) + (6.25 * height_cm) - (5 * age) - 161, 1)
    return round((10 * weight_kg) + (6.25 * height_cm) - (5 * age) - 78, 1)


def calculate_tdee(bmr: float | None, activity_level: str | None) -> float | None:
    if bmr is None:
        return None
    multiplier = ACTIVITY_MULTIPLIERS.get(activity_level or "moderate", 1.55)
    return round(bmr * multiplier, 1)


def get_healthy_weight_range(height_m: float) -> dict:
    min_w = round(18.5 * (height_m ** 2), 1)
    max_w = round(24.9 * (height_m ** 2), 1)
    return {"min_kg": min_w, "max_kg": max_w}


def get_action_plan(category: str, weight_kg: float, height_m: float, tdee: float | None) -> dict:
    healthy_range = get_healthy_weight_range(height_m)
    hydration_liters = round(weight_kg * 0.035, 1)

    if category == "Underweight":
        target_delta = round(healthy_range["min_kg"] - weight_kg, 1)
        return {
            "goal": f"Gradually gain about {max(target_delta, 0.5)} kg to reach the healthy range ({healthy_range['min_kg']}–{healthy_range['max_kg']} kg).",
            "daily_calorie_guidance": f"Aim for ~{int(tdee + 350)} kcal/day (+300 to +500 kcal surplus)." if tdee else "Aim for a modest daily calorie surplus (+300 to +500 kcal).",
            "estimated_weeks": max(1, int(round(target_delta / 0.35))) if target_delta > 0 else 2,
            "hydration_liters": hydration_liters,
            "diet_tips": [
                "Eat nutrient-dense, higher-calorie foods (nuts, avocados, eggs, full-fat dairy, oats).",
                "Add 2–3 balanced snacks between main meals.",
                "Prioritize protein (1.4–1.8 g per kg body weight) to build lean mass."
            ],
            "workout_tips": [
                "Focus on progressive strength/resistance training 3–4 days per week.",
                "Keep excessive cardio moderate so calories go toward muscle recovery."
            ],
            "warning": "If weight loss is unexplained or BMI is below 16.5, consult a doctor or registered dietitian."
        }

    elif category == "Normal":
        return {
            "goal": f"Maintain your current weight within the healthy range ({healthy_range['min_kg']}–{healthy_range['max_kg']} kg).",
            "daily_calorie_guidance": f"Maintain around ~{int(tdee)} kcal/day." if tdee else "Maintain your current balanced calorie intake.",
            "estimated_weeks": 0,
            "hydration_liters": hydration_liters,
            "diet_tips": [
                "Follow a balanced plate: lean protein, colorful vegetables, whole grains, and healthy fats.",
                "Limit ultra-processed snacks and sugary drinks."
            ],
            "workout_tips": [
                "Aim for at least 150 minutes of moderate cardio + 2 strength sessions per week.",
                "Prioritize 7–9 hours of quality sleep for metabolic health."
            ],
            "warning": None
        }

    elif category == "Overweight":
        target_delta = round(weight_kg - healthy_range["max_kg"], 1)
        return {
            "goal": f"Gradually reduce about {max(target_delta, 0.5)} kg to reach the healthy range ({healthy_range['min_kg']}–{healthy_range['max_kg']} kg).",
            "daily_calorie_guidance": f"Aim for ~{max(1200, int(tdee - 400))} kcal/day (~300–500 kcal deficit)." if tdee else "Aim for a sustainable daily calorie deficit (~300–500 kcal).",
            "estimated_weeks": max(1, int(round(target_delta / 0.5))) if target_delta > 0 else 2,
            "hydration_liters": hydration_liters,
            "diet_tips": [
                "Increase high-fiber vegetables and lean protein to stay full longer.",
                "Replace sugary beverages with water, unsweetened tea, or black coffee.",
                "Use portion awareness and track meals for 2–3 weeks."
            ],
            "workout_tips": [
                "Combine 8,000–10,000 daily steps with 3–4 days of brisk cardio or cycling.",
                "Add 2–3 resistance workouts per week to preserve muscle mass."
            ],
            "warning": "Avoid crash diets; aim for a steady ~0.4–0.6 kg per week."
        }

    else:  # Obese
        target_delta = round(weight_kg - healthy_range["max_kg"], 1)
        return {
            "goal": f"Start with a manageable first milestone: lose 5–10% of current weight ({round(weight_kg * 0.05, 1)}–{round(weight_kg * 0.1, 1)} kg).",
            "daily_calorie_guidance": f"Aim for ~{max(1400, int(tdee - 500))} kcal/day under professional guidance." if tdee else "Focus on a steady, medically safe calorie deficit (~500 kcal/day).",
            "estimated_weeks": max(4, int(round((weight_kg * 0.05) / 0.5))),
            "hydration_liters": hydration_liters,
            "diet_tips": [
                "Prioritize whole, minimally processed foods with high protein and fiber.",
                "Plan meals ahead and minimize liquid calories.",
                "Eat slowly and avoid late-night heavy meals."
            ],
            "workout_tips": [
                "Start with low-impact activities (walking, swimming, stationary cycling) 20–30 mins/day.",
                "Gradually introduce bodyweight or light resistance training to protect joints."
            ],
            "warning": "Strongly consider consulting a physician before starting an intense exercise or calorie-restricted program."
        }

        