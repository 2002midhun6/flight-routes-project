
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import AirportRoute
from .serializers import AirportRouteSerializer
from django.shortcuts import get_object_or_404



class AirportRouteListCreateAPIView(APIView):
    """Handles GET (list all) and POST (create new) at /api/routes/"""

    def get(self, request):
        routes = AirportRoute.objects.all()
        serializer = AirportRouteSerializer(routes, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = AirportRouteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AirportRouteDetailAPIView(APIView):
    """Handles GET (one), PUT (update), DELETE at /api/routes/<pk>/"""

    def get(self, request, pk):
        route = get_object_or_404(AirportRoute, pk=pk)
        serializer = AirportRouteSerializer(route)
        return Response(serializer.data)

    def put(self, request, pk):
        route = get_object_or_404(AirportRoute, pk=pk)
        serializer = AirportRouteSerializer(route, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        route = get_object_or_404(AirportRoute, pk=pk)
        route.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
# --- add these imports at the top of routes/views.py ---


# Q1: Find the Nth Left or Right Node
class NthNodeAPIView(APIView):
    """
    GET /api/routes/nth-node/?root_id=1&direction=left&n=2
    """
    def get(self, request):
        root_id = request.query_params.get('root_id')
        direction = request.query_params.get('direction')  # 'left' or 'right'
        n = int(request.query_params.get('n', 0))

        node = get_object_or_404(AirportRoute, pk=root_id)

        for _ in range(n):
            node = AirportRoute.objects.filter(parent=node, position=direction).first()
            if node is None:
                return Response({"detail": "No node found at that depth."}, status=404)

        serializer = AirportRouteSerializer(node)
        return Response(serializer.data)


# Q2: Find the Longest Node based on duration
class LongestDurationAPIView(APIView):
    """
    GET /api/routes/longest/
    """
    def get(self, request):
        node = AirportRoute.objects.exclude(position='root').order_by('-duration').first()
        if node is None:
            return Response({"detail": "No airports found."}, status=404)
        serializer = AirportRouteSerializer(node)
        return Response(serializer.data)


# Q3: Find the Shortest Route (by duration) Between Two Airports
class ShortestBetweenAPIView(APIView):
    """
    GET /api/routes/shortest/?airport1_id=2&airport2_id=3
    """
    def get(self, request):
        id1 = request.query_params.get('airport1_id')
        id2 = request.query_params.get('airport2_id')

        a1 = get_object_or_404(AirportRoute, pk=id1)
        a2 = get_object_or_404(AirportRoute, pk=id2)

        def ancestor_chain(node):
            chain = []
            while node is not None:
                chain.append(node)
                node = node.parent
            return chain

        chain1 = ancestor_chain(a1)
        chain2 = ancestor_chain(a2)
        chain2_ids = {n.id: i for i, n in enumerate(chain2)}

        lca, idx1 = None, None
        for i, node in enumerate(chain1):
            if node.id in chain2_ids:
                lca, idx1 = node, i
                break

        if lca is None:
            return Response({"detail": "Airports are not connected."}, status=404)

        idx2 = chain2_ids[lca.id]
        side1 = chain1[:idx1]
        side2 = chain2[:idx2]
        total_duration = sum(n.duration for n in side1) + sum(n.duration for n in side2)
        path = list(reversed(side1)) + [lca] + side2

        return Response({
            "path": [n.airport_code for n in path],
            "total_duration": total_duration
        })