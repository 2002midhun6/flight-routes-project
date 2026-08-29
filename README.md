# Flight Routes Management System

A full-stack flight route management application built with **Django REST Framework** and **React**.

The application allows users to create airports and routes between airports, find routes based on position and duration, and calculate the shortest route between two airports using **Dijkstra's algorithm**.

## Features

* Create and list airports
* Create and list routes
* Assign a route as `left` or `right`
* Set route duration
* Find the Nth left or right node from an airport
* Find the route with the longest duration
* Find the shortest path between two airports
* REST API using Django REST Framework
* React frontend for interacting with the APIs

## Tech Stack

### Backend

* Python
* Django
* Django REST Framework
* SQLite

### Frontend

* React
* JavaScript
* Vite

## Project Structure

```text
flight_routes_project/
│
├── flight_routes_project/
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
│
├── routes/
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   └── urls.py
│
├── flight-routes-frontend/
│   ├── src/
│   │   └── App.jsx
│   ├── package.json
│   └── ...
│
├── manage.py
├── requirements.txt
└── README.md
```

## Data Model

### Airport

Each airport contains a unique airport code.

```text
Airport
- id
- code
```

### Route

Each route connects two airports and contains:

```text
Route
- id
- from_airport
- to_airport
- position
- duration
```

A route can have one of two positions:

* `left`
* `right`

Each airport can have only one `left` route and one `right` route.

## API Endpoints

### Airports

#### List Airports

```http
GET /api/airports/
```

#### Create Airport

```http
POST /api/airports/
```

Example:

```json
{
    "code": "COK"
}
```

### Routes

#### List Routes

```http
GET /api/routes/
```

#### Create Route

```http
POST /api/routes/
```

Example:

```json
{
    "from_airport": 1,
    "to_airport": 2,
    "position": "left",
    "duration": 60
}
```

### Q1 — Find Nth Left or Right Node

```http
GET /api/routes/nth-node/?airport_id=1&direction=left&n=2
```

Parameters:

* `airport_id` — starting airport
* `direction` — `left` or `right`
* `n` — number of nodes to traverse

### Q2 — Find Longest Route

```http
GET /api/routes/longest/
```

Returns the route with the highest duration.

### Q3 — Find Shortest Path Between Two Airports

```http
GET /api/routes/shortest/?airport1_id=1&airport2_id=5
```

The shortest path is calculated using **Dijkstra's algorithm**.

Example response:

```json
{
    "path": [
        "COK",
        "BLR",
        "DEL"
    ],
    "total_duration": 150
}
```

## Running the Backend

Clone the repository and move into the project directory:

```bash
cd flight_routes_project
```

Create and activate a virtual environment:

```bash
python -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run migrations:

```bash
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000/
```

## Running the Frontend

Open another terminal and go to the frontend directory:

```bash
cd flight-routes-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The React application will then be available at the URL shown by Vite.

## Shortest Path Algorithm

The shortest route between two airports is calculated using **Dijkstra's algorithm**.

The algorithm:

1. Starts from the selected source airport.
2. Assigns a distance of `0` to the source.
3. Explores connected airports.
4. Calculates the total duration to each neighboring airport.
5. Updates the shortest known distance when a shorter path is found.
6. Continues until the destination airport is reached.
7. Reconstructs the shortest path using the previous-node information.

The implementation uses a priority queue (`heapq`) to efficiently select the airport with the smallest known distance.

## Validation

The application validates:

* Required airport and route fields
* Route position (`left` or `right`)
* Unique airport codes
* Only one left route per airport
* Only one right route per airport
* Valid shortest-path requests

## Notes

Routes are treated as bidirectional when calculating the shortest path.

The route duration is used as the edge weight for Dijkstra's algorithm.


