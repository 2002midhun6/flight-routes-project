
from django.db import models

class AirportRoute(models.Model):
    airport_code = models.CharField(max_length=10)
    position = models.CharField(max_length=10)   # 'root', 'left', or 'right'
    duration = models.FloatField()
    parent = models.ForeignKey('self', null=True, blank=True, related_name='children', on_delete=models.CASCADE)

    def __str__(self):
        return self.airport_code