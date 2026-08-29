# routes/serializers.py
from rest_framework import serializers
from .models import Airport, Route

class AirportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Airport
        fields = ['id', 'code']

class RouteSerializer(serializers.ModelSerializer):
    from_code = serializers.CharField(source='from_airport.code', read_only=True)
    to_code = serializers.CharField(source='to_airport.code', read_only=True)

    class Meta:
        model = Route
        fields = ['id', 'from_airport', 'to_airport', 'from_code', 'to_code', 'position', 'duration']