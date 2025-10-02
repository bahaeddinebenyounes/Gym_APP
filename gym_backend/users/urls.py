from rest_framework.routers import DefaultRouter
from .views import MemberProfileViewSet, PaymentViewSet, TrainerProfileViewSet, checkin_member,checkin_card, SpecializationViewSet, handle_rfid_scan, staff_login
from django.urls import path

router = DefaultRouter()
router.register(r'membres', MemberProfileViewSet, basename='membre')
router.register(r'entraineurs', TrainerProfileViewSet, basename='entraineur')
router.register(r'trainers', TrainerProfileViewSet, basename='trainer')  # <- add this
router.register(r'specializations', SpecializationViewSet, basename='specialization')
router.register(r'payments', PaymentViewSet, basename='payment')

urlpatterns = [
    path('checkin/<uuid:uuid>/', checkin_member, name='checkin'),
    path('checkin/card/', checkin_card, name='checkin_rfid'),
    path('rfid/scan/',handle_rfid_scan, name='rfid_scan'),
    path('staff_login/', staff_login, name='staff_login'),
]
urlpatterns += router.urls
