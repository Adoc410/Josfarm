from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User

PAYLOAD = {
    "full_name": "Joan Farmer",
    "phone": "+256700000001",
    "email": "joan@example.com",
    "password": "StrongPass#2026",
}


class AuthTests(APITestCase):
    def register(self, **overrides):
        return self.client.post(reverse("register"), {**PAYLOAD, **overrides}, format="json")

    def test_register_returns_user_and_tokens(self):
        res = self.register()
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)
        self.assertEqual(res.data["user"]["phone"], PAYLOAD["phone"])
        self.assertTrue(User.objects.get(phone=PAYLOAD["phone"]).profile)

    def test_register_without_email(self):
        res = self.register(email="")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIsNone(User.objects.get(phone=PAYLOAD["phone"]).email)

    def test_register_duplicate_phone_rejected(self):
        self.register()
        res = self.register(email="other@example.com")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("phone", res.data)

    def test_register_weak_password_rejected(self):
        res = self.register(password="12345678")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", res.data)

    def test_login_with_phone(self):
        self.register()
        res = self.client.post(reverse("login"), {"identifier": PAYLOAD["phone"], "password": PAYLOAD["password"]})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)

    def test_login_with_email(self):
        self.register()
        res = self.client.post(reverse("login"), {"identifier": "JOAN@example.com", "password": PAYLOAD["password"]})
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_login_wrong_password(self):
        self.register()
        res = self.client.post(reverse("login"), {"identifier": PAYLOAD["phone"], "password": "wrong"})
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_requires_auth(self):
        self.assertEqual(self.client.get(reverse("me")).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_returns_current_user(self):
        token = self.register().data["access"]
        res = self.client.get(reverse("me"), HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["full_name"], PAYLOAD["full_name"])

    def test_token_refresh(self):
        refresh = self.register().data["refresh"]
        res = self.client.post(reverse("token-refresh"), {"refresh": refresh})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)

    def test_profile_update(self):
        token = self.register().data["access"]
        res = self.client.patch(
            reverse("profile"), {"district": "Kitgum", "village": "Pandwong"},
            format="json", HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["district"], "Kitgum")
