
from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health_check'),
    path('assets/', views.asset_list, name='asset_list'),
    path(
        'assets/<str:asset_id>/readings/',
        views.asset_readings,
        name='asset_readings'
    ),
    path(
    'assets/<str:asset_id>/analytics/',
    views.asset_analytics,
    name='asset_analytics'
    ),
    path(
    'assets/comparison/',
    views.asset_comparison,
    name='asset_comparison'
    ),
    path(
    'assets/<str:asset_id>/anomalies/',
    views.asset_anomalies,
    name='asset_anomalies'
    ),
    path(
    'assets/<str:asset_id>/forecast/',
    views.asset_forecast,
    name='asset_forecast'
    ),
    path(
    'dashboard/summary/',
    views.dashboard_summary,
    name='dashboard_summary'
    ),

    path('analytics/daily-energy/', views.daily_energy, name='daily_energy'),
]
