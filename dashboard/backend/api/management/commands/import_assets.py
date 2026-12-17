
import csv
from pathlib import Path
from datetime import datetime, timezone

from django.core.management.base import BaseCommand
from api.models import Asset


class Command(BaseCommand):
    help = "Import asset metadata from AssetList.csv"

    def handle(self, *args, **options):

        # Locate the CSV file from the project root
        csv_path = (
            Path(__file__).resolve().parents[5]
            / "data"
            / "raw"
            / "metadata"
            / "AssetList.csv"
        )

        if not csv_path.exists():
            self.stdout.write(
                self.style.ERROR(f"CSV file not found: {csv_path}")
            )
            return

        imported = 0

        with open(csv_path, "r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)

            for row in reader:

                def parse_datetime(value):
                    if not value:
                        return None

                    return datetime.strptime(
                        value.strip(), "%d/%m/%Y %H:%M"
                    ).replace(tzinfo=timezone.utc)

                Asset.objects.update_or_create(
                    asset_id=row["asset_id"].strip(),
                    defaults={
                        "asset_type": row["asset_type"].strip(),
                        "em_manufacturer": row["em_manufacturer"].strip() or None,
                        "em_model": row["em_model"].strip() or None,
                        "em_communication_protocol": (
                            row["em_communication_protocol"].strip() or None
                        ),
                        "em_acquisition_pathway": (
                            row["em_acquisition_pathway"].strip() or None
                        ),
                        "stream_start_utc": parse_datetime(
                            row["stream_start_utc"]
                        ),
                        "stream_end_utc": parse_datetime(
                            row["stream_end_utc"]
                        ),
                        "is_submeter": (
                            row["is_submeter"].strip().lower()
                            in {"true", "1", "yes"}
                        ),
                    },
                )

                imported += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully imported/updated {imported} assets."
            )
        )
