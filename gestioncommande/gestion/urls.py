from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RiderViewSet, CommandesViewSet , login_view, logout_view, me_view , change_password , stats_view


router = DefaultRouter()
router.register(r'riders', RiderViewSet)
router.register(r'commandes', CommandesViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('login/', login_view),
    path('moi/', me_view),
    path('change-password/', change_password),
    path('logout/', logout_view),
    path('stats/', stats_view),
]