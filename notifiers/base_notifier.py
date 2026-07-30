"""
BaseNotifier - Abstract base class for all notification channels.

Extend this class to add SMS, Email, or Push notification support
without modifying the core agent logic.
"""

from abc import ABC, abstractmethod


class BaseNotifier(ABC):
    """Abstract notifier that every channel must implement."""

    @abstractmethod
    def send(self, to: str, message: str, latitude: float = None, longitude: float = None) -> dict:
        """
        Send a notification to a recipient.

        Args:
            to: Recipient identifier (phone number, email, device token, etc.)
            message: The text message to send.
            latitude: Optional GPS latitude for location sharing.
            longitude: Optional GPS longitude for location sharing.

        Returns:
            dict with keys:
                - success (bool)
                - message_id (str or None)
                - error (str or None)
        """
        pass

    @property
    @abstractmethod
    def channel_name(self) -> str:
        """Return a human-readable channel name (e.g., 'WhatsApp')."""
        pass
