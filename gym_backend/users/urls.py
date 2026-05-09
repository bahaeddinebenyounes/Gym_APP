from rest_framework.routers import DefaultRouter
from .views import (
    MemberProfileViewSet, PaymentViewSet, TrainerPaymentViewSet,
    TrainerProfileViewSet, assign_members_to_trainer,
    checkin_member, checkin_card, SpecializationViewSet,
    handle_rfid_scan, staff_login, unassign_member_from_trainer,
    # New
    MembershipPlanViewSet, CourseViewSet,
    create_trainer_stripe_payment, stripe_webhook,
)
from django.urls import path

router = DefaultRouter()
router.register(r'membres', MemberProfileViewSet, basename='membre')
router.register(r'trainers', TrainerProfileViewSet, basename='trainer')
router.register(r'specializations', SpecializationViewSet, basename='specialization')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'plans', MembershipPlanViewSet, basename='plan')
router.register(r'courses', CourseViewSet, basename='course')

urlpatterns = [
    # ── Checkin ────────────────────────────────────────────────────────────
    # IMPORTANT: specific paths must come BEFORE parameterised ones
    path('checkin/card/', checkin_card, name='checkin_card'),          # ← first
    path('checkin/rfid/', handle_rfid_scan, name='rfid_scan'),
    path('checkin/<uuid:uuid>/', checkin_member, name='checkin_uuid'),  # ← second

    # ── Auth ───────────────────────────────────────────────────────────────
    path('staff_login/', staff_login, name='staff_login'),

    # ── Trainer custom actions ─────────────────────────────────────────────
    path('trainers/<int:trainer_id>/assign-members/', assign_members_to_trainer),
    path('trainers/<int:trainer_id>/unassign-member/<int:member_id>/', unassign_member_from_trainer),
    path('trainers/<int:trainer_pk>/payments/',
         TrainerPaymentViewSet.as_view({'get': 'list', 'post': 'create'})),
    path('trainers/<int:trainer_pk>/payments/<int:pk>/',
         TrainerPaymentViewSet.as_view({'patch': 'partial_update', 'delete': 'destroy'})),

    # ── Stripe ─────────────────────────────────────────────────────────────
    path('stripe/trainer-payment/<int:payment_id>/', create_trainer_stripe_payment),
    path('stripe/webhook/', stripe_webhook),
]

urlpatterns += router.urls