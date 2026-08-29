# routes/serializers.py
from rest_framework import serializers
from .models import AirportRoute

class AirportRouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = AirportRoute
        fields = ['id', 'airport_code', 'position', 'duration', 'parent']