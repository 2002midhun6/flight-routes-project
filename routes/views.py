# routes/views.py
import heapq
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import Airport, Route
from .serializers import AirportSerializer, RouteSerializer


class AirportListCreateAPIView(APIView):

    def get(self, request):
        airports = Airport.objects.all()
        return Response(AirportSerializer(airports, many=True).data)

    def post(self, request):
        serializer = AirportSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RouteListCreateAPIView(APIView):

    def get(self, request):
        routes = Route.objects.select_related('from_airport', 'to_airport').all()
        return Response(RouteSerializer(routes, many=True).data)

    def post(self, request):
        serializer = RouteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


#  Find the Nth Left or Right Node
class NthNodeAPIView(APIView):
    """GET /api/routes/nth-node/?root_id=1&direction=left&n=2"""

    def get(self, request):
        root_id = request.query_params.get('root_id')
        direction = request.query_params.get('direction')
        n = int(request.query_params.get('n', 0))

        node = get_object_or_404(Airport, pk=root_id)

        for _ in range(n):
            route = Route.objects.filter(from_airport=node, position=direction).first()
            if route is None:
                return Response({"detail": "No node found at that depth."}, status=404)
            node = route.to_airport

        return Response(AirportSerializer(node).data)


#  Find the Longest Route by duration
class LongestDurationAPIView(APIView):

    def get(self, request):
        route = Route.objects.select_related('from_airport', 'to_airport').order_by('-duration').first()
        if route is None:
            return Response({"detail": "No routes found."}, status=404)
        return Response(RouteSerializer(route).data)


# Shortest path between two airports
class ShortestPathAPIView(APIView):

    def get(self, request):
        id1 = request.query_params.get('airport1_id')
        id2 = request.query_params.get('airport2_id')

        start = get_object_or_404(Airport, pk=id1)
        end = get_object_or_404(Airport, pk=id2)

        routes = Route.objects.select_related('from_airport', 'to_airport').all()
        graph = {}
        for r in routes:
            graph.setdefault(r.from_airport_id, []).append((r.to_airport_id, r.duration))
            graph.setdefault(r.to_airport_id, []).append((r.from_airport_id, r.duration))

        distances = {start.id: 0}
        previous = {}
        visited = set()
        heap = [(0, start.id)]

        while heap:
            dist, node_id = heapq.heappop(heap)
            if node_id in visited:
                continue
            visited.add(node_id)

            if node_id == end.id:
                break

            for neighbor_id, weight in graph.get(node_id, []):
                new_dist = dist + weight
                if neighbor_id not in distances or new_dist < distances[neighbor_id]:
                    distances[neighbor_id] = new_dist
                    previous[neighbor_id] = node_id
                    heapq.heappush(heap, (new_dist, neighbor_id))

        if end.id not in distances:
            return Response({"detail": "No path found between these airports."}, status=404)

        path_ids = []
        node_id = end.id
        while node_id != start.id:
            path_ids.append(node_id)
            node_id = previous[node_id]
        path_ids.append(start.id)
        path_ids.reverse()

        code_lookup = {a.id: a.code for a in Airport.objects.filter(id__in=path_ids)}
        path_codes = [code_lookup[i] for i in path_ids]

        return Response({
            "path": path_codes,
            "total_duration": distances[end.id],
        })