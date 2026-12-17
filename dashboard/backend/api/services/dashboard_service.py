from .comparison_service import get_asset_comparison


def get_dashboard_summary():
    """
    Return high-level energy monitoring statistics.
    """

    assets = get_asset_comparison()

    return {
        "total_assets": len(assets),
        "total_energy_kwh": sum(
            asset["total_energy_kwh"] for asset in assets
        ),
        "total_reliable_readings": sum(
            asset["reliable_readings"] for asset in assets
        ),
        "assets_with_data": len(assets),
    }