
from pathlib import Path
import pandas as pd

# Project root directory
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent

# Dataset directory
DATA_PATH = PROJECT_ROOT / "data" / "raw" / "data_parquet"


def get_parquet_files():
    """Find all Parquet files recursively."""
    return list(DATA_PATH.rglob("*.parquet"))


def load_asset_data(asset_id, phase="ALL", columns=None):
    """Load records for a particular asset from all Parquet files."""

    if columns is None:
        columns = [
            "AssetId",
            "Phase",
            "window_start_utc",
            "Energy_kWh_15m",
            "IsReliableWindow",
            "DataCoveragePct",
            "ReliableCoveragePct"
        ]

    parquet_files = get_parquet_files()
    asset_data = []

    for file in parquet_files:
        df = pd.read_parquet(file, columns=columns)

        df = df[
            (df["AssetId"] == asset_id) &
            (df["Phase"] == phase)
        ]

        if not df.empty:
            asset_data.append(df)

    if not asset_data:
        return pd.DataFrame(columns=columns)

    result = pd.concat(asset_data, ignore_index=True)

    result["window_start_utc"] = pd.to_datetime(
        result["window_start_utc"], utc=True
    )

    return result.sort_values(
        "window_start_utc"
    ).reset_index(drop=True)
