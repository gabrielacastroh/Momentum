from django.urls import path, include
from .views import (
    GoalListCreateView,
    GoalDetailView,
    SubtaskListCreateView,
    SubtaskToggleView,
    SubtaskDetailView,
)

urlpatterns = [
    path('', GoalListCreateView.as_view(), name='goal-list-create'),
    path('<int:pk>/', GoalDetailView.as_view(), name='goal-detail'),
    path('<int:goal_id>/subtasks/', SubtaskListCreateView.as_view(), name='subtask-list-create'),
    path('<int:goal_id>/subtasks/<int:pk>/toggle/', SubtaskToggleView.as_view(), name='subtask-toggle'),
    path('<int:goal_id>/subtasks/<int:pk>/', SubtaskDetailView.as_view(), name='subtask-detail'),
]
