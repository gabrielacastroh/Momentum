from datetime import date, timedelta
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.goals.models import Goal
from .models import ProgressLog, DailyActivity
from .serializers import ProgressLogSerializer
from .services import (
    get_current_streak,
    get_longest_streak,
    get_activity_heatmap,
    get_monthly_stats,
    get_progress_trend,
)


class DashboardStatsView(APIView):
    def get(self, request):
        user = request.user
        # Si no tiene ningún goal, las rachas se muestran en 0 para que el dashboard sea coherente
        has_goals = Goal.objects.filter(user=user).exists()
        if not has_goals:
            return Response({
                'current_streak': 0,
                'longest_streak': 0,
            })
        current_streak = get_current_streak(user)
        longest_streak = get_longest_streak(user)
        return Response({
            'current_streak': current_streak,
            'longest_streak': longest_streak,
        })


class ActivityHeatmapView(APIView):
    def get(self, request):
        user = request.user
        end = date.today()
        start = end - timedelta(days=365)
        heatmap = get_activity_heatmap(user, start, end)
        return Response({
            'start': str(start),
            'end': str(end),
            'data': heatmap,
        })


class MonthlyStatsView(APIView):
    def get(self, request, year, month):
        user = request.user
        stats = get_monthly_stats(user, int(year), int(month))
        return Response(stats)


class GoalProgressTrendView(APIView):
    def get(self, request, goal_id):
        user = request.user
        days = int(request.query_params.get('days', 30))
        trend = get_progress_trend(user, goal_id, days)
        return Response({'data': trend})
