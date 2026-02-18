from django.db import models
from django.conf import settings
from django.utils import timezone


class ProgressLog(models.Model):
    goal = models.ForeignKey(
        'goals.Goal',
        on_delete=models.CASCADE,
        related_name='progress_logs'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='progress_logs'
    )
    progress_percent = models.PositiveSmallIntegerField(default=0)
    recorded_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'progress_logs'
        ordering = ['-recorded_at']
        indexes = [
            models.Index(fields=['user', 'recorded_at']),
            models.Index(fields=['goal', 'recorded_at']),
        ]


class DailyActivity(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='daily_activities'
    )
    date = models.DateField(db_index=True)
    activity_count = models.PositiveIntegerField(default=0)
    goals_touched = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'daily_activities'
        ordering = ['-date']
        verbose_name_plural = 'Daily activities'
        unique_together = [['user', 'date']]
