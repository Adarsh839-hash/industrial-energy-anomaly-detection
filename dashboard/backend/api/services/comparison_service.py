
from pathlib import Path
from functools import lru_cache

import duckdb


PROJECT_ROOT = Path(__file__).resolve().parents[4]
PARQUET_ROOT = PROJECT_ROOT / "data" / "raw" / "data_parquet"


@lru_cache(maxsize=1)
def get_asset_comparison():
    """
    Compare energy consumption across all assets.
    Cache the result to avoid repeated Parquet scans.
    """

    parquet_pattern = (
        PARQUET_ROOT / "asset_id=*" / "dt_utc=*" / "*.parquet"
    )

    if not list(PARQUET_ROOT.glob("asset_id=*/dt_utc=*/*.parquet")):
        raise FileNotFoundError("No Parquet data found")

    parquet_path = parquet_pattern.as_posix()

    query = f"""
        SELECT
            asset_id,
            SUM(Energy_kWh_15m) AS total_energy_kwh,
            AVG(Demand_kW) AS average_demand_kw,
            AVG(AvgPower_kW_15m) AS average_power_kw,
            COUNT(*) AS reliable_readings
        FROM read_parquet(
            '{parquet_path}',
            hive_partitioning = true
        )
        WHERE Phase = 'ALL'
          AND IsReliableWindow = 1
        GROUP BY asset_id
        ORDER BY total_energy_kwh DESC
    """

    connection = duckdb.connect(database=":memory:")

    try:
        rows = connection.execute(query).fetchall()
        columns = [column[0] for column in connection.description]

        return [
            dict(zip(columns, row))
            for row in rows
        ]

    finally:
        connection.close()
