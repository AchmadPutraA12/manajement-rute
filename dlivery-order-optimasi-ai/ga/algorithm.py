import random
import numpy as np
from typing import List, Tuple
from .models import OrderNode, GaResult
from .distance import create_distance_matrix
from .fitness import calculate_fitness, calculate_route_distance

class RouteOptimizerGA:
    def __init__(self, depot: dict, orders: List[OrderNode], 
                 pop_size: int = 30, max_gen: int = 100, 
                 crossover_rate: float = 0.8, mutation_rate: float = 0.1):
        self.depot = depot
        self.orders = orders
        self.pop_size = pop_size
        self.max_gen = max_gen
        self.crossover_rate = crossover_rate
        self.mutation_rate = mutation_rate
        
        self.distance_matrix = create_distance_matrix(self.depot, self.orders)
        self.num_nodes = len(orders)
        
    def _create_initial_population(self) -> List[List[int]]:
        population = []
        base_route = list(range(1, self.num_nodes + 1))
        
        for _ in range(self.pop_size):
            route = base_route.copy()
            random.shuffle(route)
            population.append(route)
            
        return population
        
    def _tournament_selection(self, population: List[List[int]], fitnesses: List[float], k: int = 3) -> List[int]:
        selected_idx = random.sample(range(self.pop_size), k)
        best_idx = max(selected_idx, key=lambda idx: fitnesses[idx])
        return population[best_idx]
        
    def _ordered_crossover(self, parent1: List[int], parent2: List[int]) -> Tuple[List[int], List[int]]:
        if random.random() > self.crossover_rate:
            return parent1.copy(), parent2.copy()
            
        size = len(parent1)
        p1, p2 = sorted(random.sample(range(size), 2))
        
        def create_child(p1_copy, p2_copy):
            child = [-1] * size
            child[p1:p2+1] = p1_copy[p1:p2+1]
            
            p2_filtered = [x for x in p2_copy if x not in child]
            idx_p2 = 0
            for i in range(size):
                if child[i] == -1:
                    child[i] = p2_filtered[idx_p2]
                    idx_p2 += 1
            return child
            
        child1 = create_child(parent1, parent2)
        child2 = create_child(parent2, parent1)
        
        return child1, child2
        
    def _swap_mutation(self, route: List[int]):
        if random.random() < self.mutation_rate:
            idx1, idx2 = random.sample(range(self.num_nodes), 2)
            route[idx1], route[idx2] = route[idx2], route[idx1]
            
    def optimize(self) -> GaResult:
        if self.num_nodes <= 1:
            distance = calculate_route_distance([1] if self.num_nodes == 1 else [], self.distance_matrix)
            return GaResult(
                best_route=self.orders,
                total_distance_km=distance,
                best_fitness=1.0/distance if distance > 0 else float('inf'),
                generations_log=[{"generation": 0, "best_fitness": 1.0/distance if distance>0 else 0}]
            )
            
        population = self._create_initial_population()
        best_overall_route = None
        best_overall_fitness = -1.0
        generations_log = []
        
        for gen in range(self.max_gen):
            fitnesses = [calculate_fitness(ind, self.distance_matrix) for ind in population]
            
            gen_best_idx = np.argmax(fitnesses)
            if fitnesses[gen_best_idx] > best_overall_fitness:
                best_overall_fitness = fitnesses[gen_best_idx]
                best_overall_route = population[gen_best_idx].copy()
                
            generations_log.append({
                "generation": gen + 1,
                "best_fitness": best_overall_fitness,
                "avg_fitness": sum(fitnesses) / self.pop_size
            })
            
            new_population = []
            
            elite_indices = np.argsort(fitnesses)[-2:]
            new_population.extend([population[i].copy() for i in elite_indices])
            
            while len(new_population) < self.pop_size:
                parent1 = self._tournament_selection(population, fitnesses)
                parent2 = self._tournament_selection(population, fitnesses)
                
                child1, child2 = self._ordered_crossover(parent1, parent2)
                
                self._swap_mutation(child1)
                self._swap_mutation(child2)
                
                new_population.extend([child1, child2])

            population = new_population[:self.pop_size]
            
        final_route_objects = [self.orders[idx - 1] for idx in best_overall_route]
        total_distance = calculate_route_distance(best_overall_route, self.distance_matrix)
        
        return GaResult(
            best_route=final_route_objects,
            total_distance_km=total_distance,
            best_fitness=best_overall_fitness,
            generations_log=generations_log
        )
