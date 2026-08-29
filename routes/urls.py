
from django.urls import path
from .views import (
    AirportRouteListCreateAPIView,
    AirportRouteDetailAPIView,
    NthNodeAPIView,
    LongestDurationAPIView,
    ShortestBetweenAPIView,
)

urlpatterns = [
    path('routes/', AirportRouteListCreateAPIView.as_view(), name='route-list-create'),
    path('routes/<int:pk>/', AirportRouteDetailAPIView.as_view(), name='route-detail'),
    path('routes/nth-node/', NthNodeAPIView.as_view(), name='nth-node'),
    path('routes/longest/', LongestDurationAPIView.as_view(), name='longest'),
    path('routes/shortest/', ShortestBetweenAPIView.as_view(), name='shortest'),
]