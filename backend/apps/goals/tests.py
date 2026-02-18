from django.test import TestCase
from rest_framework.test import APIClient
from apps.users.models import User
from .models import Goal, Subtask


class GoalsTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='testpass123'
        )
        self.client.force_authenticate(user=self.user)

    def test_create_goal(self):
        res = self.client.post('/api/goals/', {
            'title': 'My Goal',
            'description': 'Description',
            'category': 'health',
            'status': 'active',
        })
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['title'], 'My Goal')
        self.assertEqual(Goal.objects.filter(user=self.user).count(), 1)

    def test_progress_calculation(self):
        goal = Goal.objects.create(user=self.user, title='G', status='active')
        Subtask.objects.create(goal=goal, title='S1', completed=False)
        Subtask.objects.create(goal=goal, title='S2', completed=True)
        self.assertEqual(goal.progress_percent, 50)
