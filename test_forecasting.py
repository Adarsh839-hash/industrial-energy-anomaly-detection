
from pathlib import Path

from src.energy_guard.forecasting import (
    load_forecasting_model,
    predict_energy_consumption,
)

MODEL_PATH = Path("notebooks/results/energy_guard_rf_model.pkl")

# Load the saved model
package = load_forecasting_model(MODEL_PATH)

print("Model loaded successfully!")
print("Model:", type(package["model"]).__name__)

# Sample input with all 10 required features
sample_input = {
    "hour": 12,
    "day_of_week": 2,
    "month": 6,
    "is_weekend": 0,
    "current_energy": 1.49,
    "lag_1": 1.49,
    "lag_4": 1.50,
    "lag_96": 1.48,
    "rolling_mean_1h": 1.49,
    "rolling_mean_24h": 1.48,
}

# Generate prediction
prediction = predict_energy_consumption(package, sample_input)

print("Predicted energy after 15 minutes:", prediction[0], "kWh")
