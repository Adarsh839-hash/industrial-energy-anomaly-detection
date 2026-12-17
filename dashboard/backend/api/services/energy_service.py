
from pathlib import Path
from datetime import datetime, timezone
import re

import duckdb


# Project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[4]

# Location of the Parquet dataset
PARQUET_ROOT = PROJECT_ROOT / "data" / "raw" / "data_parquet"


def validate_date(value):
    if value is None:
        return None

    try:
        parsed = datetime.fromisoformat(
            value.replace("Z", "+00:00")
        )

        # Normalize timezone-aware dates to naive UTC
        if parsed.tzinfo is not None:
            parsed = parsed.astimezone(timezone.utc)
            parsed = parsed.replace(tzinfo=None)

        return parsed

    except (ValueError, AttributeError):
        raise ValueError(
            "Invalid date format. Use YYYY-MM-DD or ISO datetime."
        )


def get_asset_readings(
    asset_id,
    start_date=None,
    end_date=None,
    limit=1000
):
    """
    Fetch energy readings for one asset directly from Parquet files.
    Only aggregate Phase='ALL' reliable readings are selected.
    """

    # Validate asset ID
    if not re.fullmatch(r"[A-Za-z0-9_-]+", asset_id):
        raise ValueError("Invalid asset ID")

    # Validate dates
    parsed_start = validate_date(start_date)
    parsed_end = validate_date(end_date)

    if (
        parsed_start is not None
        and parsed_end is not None
        and parsed_start >= parsed_end
    ):
        raise ValueError(
            "start_date must be earlier than end_date"
        )

    # Validate limit
    try:
        limit = int(limit)
    except (ValueError, TypeError):
        raise ValueError("Limit must be a valid integer")

    if limit < 1:
        raise ValueError("Limit must be greater than 0")

    limit = min(limit, 10000)

    # Locate the asset's daily Parquet files
    asset_folder = PARQUET_ROOT / f"asset_id={asset_id}"

    if not list(asset_folder.glob("dt_utc=*/*.parquet")):
        raise FileNotFoundError(
            f"No Parquet data found for asset: {asset_id}"
        )

    parquet_pattern = (
        asset_folder / "dt_utc=*" / "*.parquet"
    )

    parquet_path = parquet_pattern.as_posix()

    query = f"""
        SELECT
            window_start_utc,
            Energy_kWh_15m,
            Demand_kW,
            AvgPower_kW_15m,
            IsReliableWindow
        FROM read_parquet(
            '{parquet_path}',
            hive_partitioning = true
        )
        WHERE Phase = 'ALL'
          AND IsReliableWindow = 1
    """

    params = []

    if parsed_start is not None:
        query += " AND window_start_utc >= ?"
        params.append(parsed_start)

    if parsed_end is not None:
        query += " AND window_start_utc < ?"
        params.append(parsed_end)

    query += """
        ORDER BY window_start_utc DESC
        LIMIT ?
    """

    params.append(limit)

    connection = duckdb.connect(database=":memory:")

    try:
        rows = connection.execute(query, params).fetchall()

        # Reverse to return readings in chronological order
        rows = rows[::-1]

        columns = [
            column[0] for column in connection.description
        ]

        readings = []

        for row in rows:
            record = dict(zip(columns, row))

            if record["window_start_utc"]:
                record["window_start_utc"] = (
                    record["window_start_utc"].isoformat()
                )

            readings.append(record)

        return readings

    finally:
        connection.close()
