from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AppointmentViewSet, get_signed_url

router = DefaultRouter()
router.register(r'appointments', AppointmentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('get-signed-url/', get_signed_url, name='get-signed-url'),
]
