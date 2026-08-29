# routes/urls.py
from django.urls import path
from .views import (
    AirportListCreateAPIView,
    RouteListCreateAPIView,
    NthNodeAPIView,
    LongestDurationAPIView,
    ShortestPathAPIView,
)

urlpatterns = [
    path('airports/', AirportListCreateAPIView.as_view(), name='airport-list-create'),
    path('routes/', RouteListCreateAPIView.as_view(), name='route-list-create'),
    path('routes/nth-node/', NthNodeAPIView.as_view(), name='nth-node'),
    path('routes/longest/', LongestDurationAPIView.as_view(), name='longest'),
    path('routes/shortest/', ShortestPathAPIView.as_view(), name='shortest'),
]