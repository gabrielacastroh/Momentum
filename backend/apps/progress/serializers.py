from rest_framework import serializers
from .models import ProgressLog, DailyActivity


class ProgressLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgressLog
        fields = ('id', 'goal', 'progress_percent', 'recorded_at')


class DailyActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyActivity
        fields = ('date', 'activity_count', 'goals_touched')
