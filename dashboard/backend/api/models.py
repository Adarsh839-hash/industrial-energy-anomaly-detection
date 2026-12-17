from django.db import models


class Asset(models.Model):
    asset_id = models.CharField(max_length=50, unique=True)
    asset_type = models.CharField(max_length=100)

    em_manufacturer = models.CharField(
        max_length=100, blank=True, null=True
    )
    em_model = models.CharField(
        max_length=100, blank=True, null=True
    )
    em_communication_protocol = models.CharField(
        max_length=100, blank=True, null=True
    )
    em_acquisition_pathway = models.CharField(
        max_length=100, blank=True, null=True
    )

    stream_start_utc = models.DateTimeField(blank=True, null=True)
    stream_end_utc = models.DateTimeField(blank=True, null=True)

    is_submeter = models.BooleanField(default=False)

    def __str__(self):
        return self.asset_id