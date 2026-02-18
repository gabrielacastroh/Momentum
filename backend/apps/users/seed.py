"""
Development seed: creates a demo user for local/testing use only.

This module is for DEMO PURPOSES ONLY. It runs only when DEBUG is True.
Never runs in production. Idempotent: safe to run multiple times.
"""
import logging

from django.conf import settings
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)

# Demo credentials for development only. Used only when DEBUG=True.
DEMO_EMAIL = 'demo@momentum.app'
DEMO_PASSWORD = 'demo1234'


def seed_demo_user() -> None:
    """
    Create the demo user if it does not exist. Only runs when DEBUG=True.
    Idempotent and safe to call on every startup. Logs when user is created.
    """
    if not settings.DEBUG:
        return

    User = get_user_model()
    user, created = User.objects.get_or_create(
        email=DEMO_EMAIL,
        defaults={'username': DEMO_EMAIL},
    )
    if created:
        user.set_password(DEMO_PASSWORD)
        user.save(update_fields=['password'])
        logger.info("Demo user created: %s (development only)", DEMO_EMAIL)
