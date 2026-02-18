import sys

from django.apps import AppConfig


class UsersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.users'
    label = 'users'
    verbose_name = 'Users'

    def ready(self) -> None:
        # Local runserver: create demo user on first load (development only).
        if 'runserver' in sys.argv:
            from .seed import seed_demo_user
            seed_demo_user()
