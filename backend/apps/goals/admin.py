from django.contrib import admin
from .models import Goal, Subtask


class SubtaskInline(admin.TabularInline):
    model = Subtask
    extra = 0


@admin.register(Goal)
class GoalAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('title',)
    inlines = [SubtaskInline]


@admin.register(Subtask)
class SubtaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'goal', 'completed', 'completed_at')
