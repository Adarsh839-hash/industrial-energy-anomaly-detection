
from pathlib import Path
import duckdb
from functools import lru_cache


PROJECT_ROOT = Path(__file__).resolve().parents[4]
PARQUET_ROOT = PROJECT_ROOT / "data" / "raw" / "data_parquet"

@lru_cache(maxsize=1)
def get_daily_energy():
    """
    Calculate total daily energy consumption across all assets.
    Uses only reliable ALL-phase readings.
    Returns the latest 7 available dates.
    """

    parquet_pattern = (
        PARQUET_ROOT / "asset_id=*" / "dt_utc=*" / "*.parquet"
    )

    if not list(PARQUET_ROOT.glob("asset_id=*/dt_utc=*/*.parquet")):
        raise FileNotFoundError("No Parquet data found")

    parquet_path = parquet_pattern.as_posix()

    query = f"""
        SELECT
            CAST(window_start_utc AS DATE) AS date,
            SUM(Energy_kWh_15m) AS total_energy_kwh
        FROM read_parquet(
            '{parquet_path}',
            hive_partitioning = true
        )
        WHERE Phase = 'ALL'
          AND IsReliableWindow = 1
        GROUP BY CAST(window_start_utc AS DATE)
        ORDER BY date DESC
        LIMIT 7
    """

    connection = duckdb.connect(database=":memory:")

    try:
        rows = connection.execute(query).fetchall()

        return [
            {
                "date": str(row[0]),
                "total_energy_kwh": float(row[1] or 0)
            }
            for row in reversed(rows)
        ]

    finally:
        connection.close()
