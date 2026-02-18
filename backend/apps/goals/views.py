from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Goal, Subtask
from .serializers import (
    GoalListSerializer,
    GoalDetailSerializer,
    GoalCreateUpdateSerializer,
    SubtaskSerializer,
    SubtaskCreateSerializer,
    SubtaskToggleSerializer,
    SubtaskUpdateSerializer,
)
from .services import on_subtask_toggled, sync_goal_status_with_progress


class GoalListCreateView(generics.ListCreateAPIView):
    def get_queryset(self):
        qs = Goal.objects.filter(user=self.request.user)
        status_param = self.request.query_params.get('status')
        if status_param and status_param in ('active', 'completed', 'archived'):
            qs = qs.filter(status=status_param)
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return GoalCreateUpdateSerializer
        return GoalListSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if self.request.method == 'GET':
            context['serializer_class'] = GoalListSerializer
        return context

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        goal = serializer.save()
        return Response(
            GoalDetailSerializer(goal).data,
            status=status.HTTP_201_CREATED
        )


class GoalDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = GoalDetailSerializer

    def get_queryset(self):
        return Goal.objects.filter(user=self.request.user)


class SubtaskListCreateView(generics.ListCreateAPIView):
    serializer_class = SubtaskSerializer

    def get_queryset(self):
        goal_id = self.kwargs['goal_id']
        return Subtask.objects.filter(goal_id=goal_id, goal__user=self.request.user)

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return SubtaskCreateSerializer
        return SubtaskSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        goal = Goal.objects.filter(id=self.kwargs['goal_id'], user=self.request.user).first()
        context['goal'] = goal
        return context

    def perform_create(self, serializer):
        goal = self.get_serializer_context()['goal']
        if not goal:
            return
        serializer.save(goal=goal)

    def create(self, request, *args, **kwargs):
        goal = Goal.objects.filter(id=self.kwargs['goal_id'], user=request.user).first()
        if not goal:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = SubtaskCreateSerializer(data=request.data, context={'goal': goal})
        serializer.is_valid(raise_exception=True)
        subtask = serializer.save()
        return Response(SubtaskSerializer(subtask).data, status=status.HTTP_201_CREATED)


class SubtaskToggleView(APIView):
    def patch(self, request, goal_id, pk):
        subtask = Subtask.objects.filter(
            goal_id=goal_id,
            goal__user=request.user,
            pk=pk
        ).first()
        if not subtask:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = SubtaskToggleSerializer(subtask, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated_subtask = serializer.save()
        on_subtask_toggled(updated_subtask)
        goal = Goal.objects.get(pk=updated_subtask.goal_id)
        return Response(GoalDetailSerializer(goal).data)


class SubtaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    def get_queryset(self):
        goal_id = self.kwargs['goal_id']
        return Subtask.objects.filter(goal_id=goal_id, goal__user=self.request.user)

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return SubtaskUpdateSerializer
        return SubtaskSerializer

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        goal = Goal.objects.get(pk=instance.goal_id)
        sync_goal_status_with_progress(goal)
        return Response(GoalDetailSerializer(goal).data)

    def perform_destroy(self, instance):
        goal_id = instance.goal_id
        instance.delete()
        goal = Goal.objects.get(pk=goal_id)
        sync_goal_status_with_progress(goal)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)
