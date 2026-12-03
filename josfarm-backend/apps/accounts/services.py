from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken

from .models import FarmerProfile
from .serializers import normalize_phone

User = get_user_model()


def issue_tokens(user) -> dict:
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


@transaction.atomic
def register_farmer(*, full_name, phone, password, email=None):
    user = User.objects.create_user(phone=phone, password=password, full_name=full_name, email=email)
    FarmerProfile.objects.create(user=user)
    return user


def authenticate_identifier(identifier: str, password: str):
    """Log in with either a phone number or an email address."""
    identifier = (identifier or "").strip()
    if "@" in identifier:
        user = User.objects.filter(email__iexact=identifier).first()
    else:
        user = User.objects.filter(phone=normalize_phone(identifier)).first()

    # Same error for unknown user / wrong password / inactive: don't reveal which.
    if user is None or not user.is_active or not user.check_password(password):
        raise AuthenticationFailed("Invalid phone/email or password.")
    return user
