
"""Forecasting functions for Energy Guard."""

from pathlib import Path

import joblib
import numpy as np
import pandas as pd


def load_forecasting_model(file_path):
    """
    Load the saved Energy Guard forecasting model package.
    """
    file_path = Path(file_path)

    if not file_path.exists():
        raise FileNotFoundError(
            f"Forecasting model not found: {file_path}"
        )

    package = joblib.load(file_path)

    required_keys = {
        "model",
        "feature_columns",
        "target_column",
        "forecasting_horizon",
    }

    if not isinstance(package, dict):
        raise ValueError("Invalid model package format.")

    missing_keys = required_keys - package.keys()

    if missing_keys:
        raise ValueError(
            f"Model package is missing keys: {missing_keys}"
        )

    return package


def predict_energy_consumption(model, X_test):
    """
    Predict energy consumption for the next 15 minutes.

    X_test can be a pandas DataFrame or a dictionary
    containing one observation.
    """
    if not isinstance(model, dict):
        raise TypeError("Pass the loaded model package.")

    estimator = model["model"]
    feature_columns = model["feature_columns"]

    if isinstance(X_test, dict):
        X_test = pd.DataFrame([X_test])

    if not isinstance(X_test, pd.DataFrame):
        raise TypeError(
            "Input must be a DataFrame or dictionary."
        )

    missing_features = [
        col for col in feature_columns
        if col not in X_test.columns
    ]

    if missing_features:
        raise ValueError(
            f"Missing required features: {missing_features}"
        )

    # Maintain the exact feature order used during training.
    X_test = X_test[feature_columns].copy()

    if X_test.isnull().any().any():
        raise ValueError(
            "Input contains missing feature values."
        )

    if not np.isfinite(X_test.to_numpy(dtype=float)).all():
        raise ValueError(
            "Input contains non-finite values."
        )

    predictions = estimator.predict(X_test)

    return np.asarray(predictions).reshape(-1)


def save_forecasting_model(model, file_path):
    """
    Save a trained model or model package using Joblib.
    """
    file_path = Path(file_path)
    file_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    joblib.dump(model, file_path)

    return file_path
