"""
Management command to create the demo user (development only).
Called automatically during Docker startup after migrations.
"""
from django.core.management.base import BaseCommand

from apps.users.seed import seed_demo_user


class Command(BaseCommand):
    help = "Create demo user if missing (development only, when DEBUG=True)."

    def handle(self, *args, **options):
        seed_demo_user()
