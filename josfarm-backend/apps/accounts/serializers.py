import re

from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import FarmerProfile, User

PHONE_RE = re.compile(r"^\+?\d{9,15}$")


def normalize_phone(value: str) -> str:
    return re.sub(r"[\s\-()]", "", value or "")


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "full_name", "phone", "email"]
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=20)
    email = serializers.EmailField(required=False, allow_blank=True, allow_null=True)
    password = serializers.CharField(write_only=True)

    def validate_full_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Enter your full name.")
        return value

    def validate_phone(self, value):
        phone = normalize_phone(value)
        if not PHONE_RE.match(phone):
            raise serializers.ValidationError("Enter a valid phone number, e.g. +256700000000.")
        if User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError("An account with this phone number already exists.")
        return phone

    def validate_email(self, value):
        if not value:
            return None
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate_password(self, value):
        validate_password(value)
        return value


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    password = serializers.CharField(write_only=True)


class FarmerProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.full_name")
    phone = serializers.CharField(source="user.phone", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = FarmerProfile
        fields = ["full_name", "phone", "email", "district", "village", "preferred_language"]

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        if "full_name" in user_data:
            instance.user.full_name = user_data["full_name"].strip()
            instance.user.save(update_fields=["full_name", "updated_at"])
        return super().update(instance, validated_data)
