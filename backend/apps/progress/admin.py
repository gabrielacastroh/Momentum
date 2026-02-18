from django.contrib import admin
from .models import ProgressLog, DailyActivity


@admin.register(ProgressLog)
class ProgressLogAdmin(admin.ModelAdmin):
    list_display = ('goal', 'user', 'progress_percent', 'recorded_at')
    list_filter = ('recorded_at',)


@admin.register(DailyActivity)
class DailyActivityAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'activity_count', 'goals_touched')
