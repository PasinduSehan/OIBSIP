def calculate_bmi(weight_kg: float, height_m: float) -> float:
    return round(weight_kg / (height_m ** 2), 2)


def classify_bmi(bmi: float) -> dict:
    if bmi < 18.5:
        return {
            "category": "Underweight",
            "color": "#3b82f6",  # Blue
            "advice": "Consider a nutrient-rich diet and consult a healthcare provider to reach a healthy weight."
        }
    elif 18.5 <= bmi < 25.0:
        return {
            "category": "Normal",
            "color": "#10b981",  # Emerald Green
            "advice": "Great job! Maintain your balanced diet and regular physical activity."
        }
    elif 25.0 <= bmi < 30.0:
        return {
            "category": "Overweight",
            "color": "#f59e0b",  # Amber
            "advice": "Incorporate regular exercise and mindful portion control to move toward a healthier range."
        }
    else:
        return {
            "category": "Obese",
            "color": "#ef4444",  # Red
            "advice": "Consult a healthcare professional for a personalized nutrition and fitness plan."
        }