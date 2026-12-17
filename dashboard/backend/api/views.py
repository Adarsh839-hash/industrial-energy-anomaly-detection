
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Asset
from .serializers import AssetSerializer
from .services.energy_service import get_asset_readings
from .services.analytics_service import get_asset_analytics
from .services.comparison_service import get_asset_comparison
from .services.anomaly_service import get_asset_anomalies
from .services.forecasting_service import get_asset_forecast
from .services.dashboard_service import get_dashboard_summary
from .services.daily_energy_service import get_daily_energy

@api_view(['GET'])
def health_check(request):
    return Response({
        "status": "success",
        "message": "Energy Guard Backend is running!",
        "project": "Energy Guard"
    })


@api_view(['GET'])
def asset_list(request):
    assets = Asset.objects.all()
    serializer = AssetSerializer(assets, many=True)

    return Response(serializer.data)


@api_view(['GET'])
def asset_readings(request, asset_id):
    if not Asset.objects.filter(asset_id=asset_id).exists():
        return Response(
            {"error": "Asset not found"},
            status=404
        )

    try:
        readings = get_asset_readings(
            asset_id=asset_id,
            start_date=request.query_params.get('start_date'),
            end_date=request.query_params.get('end_date'),
            limit=request.query_params.get('limit', 1000)
        )

        return Response({
            "asset_id": asset_id,
            "count": len(readings),
            "readings": readings
        })

    except (ValueError, FileNotFoundError) as error:
        return Response(
            {"error": str(error)},
            status=400
        )

@api_view(['GET'])
def asset_analytics(request, asset_id):

    if not Asset.objects.filter(asset_id=asset_id).exists():
        return Response(
            {"error": "Asset not found"},
            status=404
        )

    try:
        analytics = get_asset_analytics(asset_id)
        return Response(analytics)

    except (ValueError, FileNotFoundError) as error:
        return Response(
            {"error": str(error)},
            status=400
        )

@api_view(['GET'])
def asset_comparison(request):
    try:
        results = get_asset_comparison()

        return Response({
            "total_assets": len(results),
            "results": results
        })

    except FileNotFoundError as error:
        return Response(
            {"error": str(error)},
            status=400
        )

@api_view(['GET'])
def asset_anomalies(request, asset_id):
    if not Asset.objects.filter(asset_id=asset_id).exists():
        return Response({"error": "Asset not found"}, status=404)

    anomalies = get_asset_anomalies(asset_id)

    return Response({
        "asset_id": asset_id,
        "total_anomalies": len(anomalies),
        "anomalies": anomalies
    })

@api_view(['GET'])
def asset_forecast(request, asset_id):
    if not Asset.objects.filter(asset_id=asset_id).exists():
        return Response({"error": "Asset not found"}, status=404)

    forecast = get_asset_forecast(asset_id)

    return Response({
        "asset_id": asset_id,
        "forecast_count": len(forecast),
        "forecast": forecast
    })

@api_view(['GET'])
def dashboard_summary(request):
    try:
        summary = get_dashboard_summary()
        return Response(summary)

    except FileNotFoundError as error:
        return Response(
            {"error": str(error)},
            status=400
        )

@api_view(['GET'])
def daily_energy(request):
    try:
        data = get_daily_energy()
        return Response({
            "total_days": len(data),
            "results": data
        })
    except FileNotFoundError as error:
        return Response({"error": str(error)}, status=400)