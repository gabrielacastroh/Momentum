from django.test import TestCase
from rest_framework.test import APIClient
from .models import User


class AuthTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='testpass123'
        )

    def test_register(self):
        res = self.client.post('/api/auth/register/', {
            'email': 'new@example.com',
            'username': 'newuser',
            'password': 'securepass123',
            'password_confirm': 'securepass123',
        })
        self.assertEqual(res.status_code, 201)
        self.assertIn('user', res.data)

    def test_login(self):
        res = self.client.post('/api/auth/login/', {
            'email': 'test@example.com',
            'password': 'testpass123',
        })
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data)
        self.assertIn('user', res.data)
