from app.services import calculate_bmi, classify_bmi
from app.health_engine import (
    calculate_bmr,
    calculate_tdee,
    get_healthy_weight_range,
    get_action_plan,
)


def test_calculate_bmi():
    assert calculate_bmi(70, 1.75) == 22.86
    assert calculate_bmi(50, 1.70) == 17.30


def test_classify_bmi():
    assert classify_bmi(17.0)["category"] == "Underweight"
    assert classify_bmi(22.0)["category"] == "Normal"
    assert classify_bmi(27.5)["category"] == "Overweight"
    assert classify_bmi(32.0)["category"] == "Obese"


def test_bmr_and_tdee():
    bmr = calculate_bmr(70, 1.75, 24, "male")
    assert bmr == 1678.8
    assert calculate_tdee(bmr, "moderate") == round(1678.8 * 1.55, 1)


def test_healthy_weight_range_and_action_plan():
    r = get_healthy_weight_range(1.75)
    assert r["min_kg"] == 56.7
    assert r["max_kg"] == 76.3

    plan = get_action_plan("Overweight", 85.0, 1.75, 2600.0)
    assert "deficit" in plan["daily_calorie_guidance"].lower()
    assert len(plan["diet_tips"]) >= 2
    assert len(plan["workout_tips"]) >= 1
    assert plan["hydration_liters"] > 0