# routes/models.py
from django.db import models

class Airport(models.Model):
    """A node in the graph. Each airport is unique and can be
    reached by multiple routes (unlike a tree, where a node can
    only have one parent)."""
    code = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.code


class Route(models.Model):
    """A directed edge between two airports, with a direction
    label (left/right) and a duration (the weight of the edge)."""
    POSITION_CHOICES = [
        ('left', 'Left'),
        ('right', 'Right'),
    ]

    from_airport = models.ForeignKey(Airport, related_name='outgoing_routes', on_delete=models.CASCADE)
    to_airport = models.ForeignKey(Airport, related_name='incoming_routes', on_delete=models.CASCADE)
    position = models.CharField(max_length=5, choices=POSITION_CHOICES)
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