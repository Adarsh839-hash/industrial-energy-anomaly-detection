
from pathlib import Path
import re

import duckdb


PROJECT_ROOT = Path(__file__).resolve().parents[4]
PARQUET_ROOT = PROJECT_ROOT / "data" / "raw" / "data_parquet"


def get_asset_analytics(asset_id):
    """
    Calculate summary statistics for reliable aggregate readings.
    """

    if not re.fullmatch(r"[A-Za-z0-9_-]+", asset_id):
        raise ValueError("Invalid asset ID")

    asset_folder = PARQUET_ROOT / f"asset_id={asset_id}"

    if not list(asset_folder.glob("dt_utc=*/*.parquet")):
        raise FileNotFoundError(
            f"No Parquet data found for asset: {asset_id}"
        )

    parquet_path = (
        asset_folder / "dt_utc=*" / "*.parquet"
    ).as_posix()

    query = f"""
        SELECT
            COALESCE(SUM(Energy_kWh_15m), 0) AS total_energy_kwh,
            AVG(Demand_kW) AS average_demand_kw,
            AVG(AvgPower_kW_15m) AS average_power_kw,
            COUNT(*) AS reliable_readings
        FROM read_parquet(
            '{parquet_path}',
            hive_partitioning = true
        )
        WHERE Phase = 'ALL'
          AND IsReliableWindow = 1
    """

    connection = duckdb.connect(database=":memory:")

    try:
        result = connection.execute(query).fetchone()

        return {
            "asset_id": asset_id,
            "total_energy_kwh": result[0],
            "average_demand_kw": result[1],
            "average_power_kw": result[2],
            "reliable_readings": result[3],
        }

    finally:
        connection.close()
