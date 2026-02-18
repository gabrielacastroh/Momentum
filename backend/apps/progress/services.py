from datetime import date, timedelta
from django.utils import timezone

from apps.goals.models import Goal
from .models import ProgressLog, DailyActivity


def record_activity(user) -> None:
    today = timezone.now().date()
    obj, _ = DailyActivity.objects.get_or_create(
        user=user,
        date=today,
        defaults={'activity_count': 0, 'goals_touched': 0}
    )
    obj.activity_count += 1
    obj.save(update_fields=['activity_count', 'updated_at'])


def get_current_streak(user) -> int:
    today = timezone.now().date()
    streak = 0
    d = today
    while True:
        if DailyActivity.objects.filter(user=user, date=d).exists():
            streak += 1
            d -= timedelta(days=1)
        else:
            break
    return streak


def get_longest_streak(user) -> int:
    activities = list(
        DailyActivity.objects.filter(user=user)
        .values_list('date', flat=True)
        .order_by('date')
    )
    if not activities:
        return 0
    longest = 1
    current = 1
    for i in range(1, len(activities)):
        prev = activities[i - 1]
        curr = activities[i]
        if (curr - prev).days == 1:
            current += 1
        else:
            longest = max(longest, current)
            current = 1
    return max(longest, current)


def get_activity_heatmap(user, start_date: date, end_date: date) -> dict:
    qs = DailyActivity.objects.filter(
        user=user,
        date__gte=start_date,
        date__lte=end_date
    ).values('date', 'activity_count')
    return {str(row['date']): row['activity_count'] for row in qs}


def get_monthly_stats(user, year: int, month: int) -> dict:
    from django.db.models.functions import TruncDate

    start = timezone.datetime(year, month, 1, tzinfo=timezone.get_current_timezone())
    if month == 12:
        end = timezone.datetime(year + 1, 1, 1, tzinfo=timezone.get_current_timezone()) - timedelta(days=1)
    else:
        end = timezone.datetime(year, month + 1, 1, tzinfo=timezone.get_current_timezone()) - timedelta(days=1)

    completed_goals = Goal.objects.filter(
        user=user,
        status=Goal.Status.COMPLETED,
        updated_at__gte=start,
        updated_at__lte=end
    ).count()

    return {
        'goals_completed': completed_goals,
        'year': year,
        'month': month,
    }


def get_progress_trend(user, goal_id: int, days: int = 30):
    since = timezone.now() - timedelta(days=days)
    return list(
        ProgressLog.objects.filter(
            goal_id=goal_id,
            goal__user=user,
            recorded_at__gte=since
        ).values('recorded_at', 'progress_percent').order_by('recorded_at')
    )
