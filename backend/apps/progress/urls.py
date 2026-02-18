from django.urls import path
from .views import DashboardStatsView, ActivityHeatmapView, MonthlyStatsView, GoalProgressTrendView

urlpatterns = [
    path('dashboard/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('heatmap/', ActivityHeatmapView.as_view(), name='activity-heatmap'),
    path('monthly/<int:year>/<int:month>/', MonthlyStatsView.as_view(), name='monthly-stats'),
    path('goal/<int:goal_id>/trend/', GoalProgressTrendView.as_view(), name='goal-progress-trend'),
]
