from rest_framework import serializers
from django.utils import timezone

from .models import Goal, Subtask
from .services import sync_goal_status_with_progress


class SubtaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ('id', 'title', 'completed', 'completed_at', 'order', 'created_at')
        read_only_fields = ('completed_at', 'created_at')


class GoalListSerializer(serializers.ModelSerializer):
    progress_percent = serializers.ReadOnlyField()
    subtasks_count = serializers.SerializerMethodField()

    class Meta:
        model = Goal
        fields = (
            'id', 'title', 'description', 'category', 'target_date',
            'status', 'progress_percent', 'subtasks_count', 'created_at'
        )

    def to_representation(self, obj):
        sync_goal_status_with_progress(obj)
        return super().to_representation(obj)

    def get_subtasks_count(self, obj):
        return obj.subtasks.count()


class GoalDetailSerializer(serializers.ModelSerializer):
    progress_percent = serializers.ReadOnlyField()
    subtasks = SubtaskSerializer(many=True, read_only=True)

    class Meta:
        model = Goal
        fields = (
            'id', 'title', 'description', 'category', 'target_date',
            'status', 'progress_percent', 'subtasks', 'created_at', 'updated_at'
        )

    def to_representation(self, obj):
        sync_goal_status_with_progress(obj)
        return super().to_representation(obj)


class GoalCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Goal
        fields = ('title', 'description', 'category', 'target_date', 'status')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SubtaskCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ('title', 'order')

    def create(self, validated_data):
        goal = self.context['goal']
        validated_data['goal'] = goal
        return super().create(validated_data)


class SubtaskToggleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ('id', 'completed', 'completed_at')

    def update(self, instance, validated_data):
        completed = validated_data.get('completed', instance.completed)
        instance.completed = completed
        instance.completed_at = timezone.now() if completed else None
        instance.save()
        return instance


class SubtaskUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ('title', 'order')
