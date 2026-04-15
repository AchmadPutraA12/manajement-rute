from dataclasses import dataclass
from typing import List

@dataclass
class OrderNode:
    id: int
    lat: float
    lng: float
    priority: str
    weight: float
    order_number: str

@dataclass
class GaResult:
    best_route: List[OrderNode]
    total_distance_km: float
    best_fitness: float
    generations_log: List[dict]
