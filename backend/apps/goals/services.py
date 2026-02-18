from django.utils import timezone
from apps.progress.models import ProgressLog
from apps.progress.services import record_activity
from .models import Goal, Subtask


def recalculate_goal_progress(goal: Goal) -> int:
    total = goal.subtasks.count()
    if total == 0:
        percent = 0
    else:
        completed = goal.subtasks.filter(completed=True).count()
        percent = round((completed / total) * 100)
    return percent


def log_progress_snapshot(goal: Goal, percent: int) -> ProgressLog:
    return ProgressLog.objects.create(
        goal=goal,
        user=goal.user,
        progress_percent=percent,
        recorded_at=timezone.now()
    )


def sync_goal_status_with_progress(goal: Goal) -> None:
    """Asegura que status sea coherente con el progreso real (subtasks completadas)."""
    percent = recalculate_goal_progress(goal)
    if percent >= 100:
        if goal.status != Goal.Status.COMPLETED:
            goal.status = Goal.Status.COMPLETED
            goal.save(update_fields=['status', 'updated_at'])
    else:
        if goal.status == Goal.Status.COMPLETED:
            goal.status = Goal.Status.ACTIVE
            goal.save(update_fields=['status', 'updated_at'])


def on_subtask_toggled(subtask: Subtask) -> None:
    goal = Goal.objects.get(pk=subtask.goal_id)
    percent = recalculate_goal_progress(goal)
    log_progress_snapshot(goal, percent)
    record_activity(goal.user)
    sync_goal_status_with_progress(goal)
