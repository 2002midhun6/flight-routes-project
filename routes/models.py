# routes/models.py
from django.db import models

class Airport(models.Model):
    """Represents an airport in the flight route network."""
    code = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.code


class Route(models.Model):
    """Represents a route between two airports."""
    POSITION_CHOICES = [
        ('left', 'Left'),
        ('right', 'Right'),
    ]
    # Starting airport for this route
    from_airport = models.ForeignKey(Airport, related_name='outgoing_routes', on_delete=models.CASCADE)
    # Destination airport for this route
    to_airport = models.ForeignKey(Airport, related_name='incoming_routes', on_delete=models.CASCADE)
    # Position of the route from the source airport
    position = models.CharField(max_length=5, choices=POSITION_CHOICES)
    # Duration required to travel this route
    duration = models.FloatField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['from_airport', 'position'],
                name='one_left_one_right_per_airport',
            )
        ]

    def __str__(self):
        return f"{self.from_airport.code} --{self.position}({self.duration}km)--> {self.to_airport.code}"