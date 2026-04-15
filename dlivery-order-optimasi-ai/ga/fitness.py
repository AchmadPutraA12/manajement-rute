def calculate_route_distance(route_indices: list, distance_matrix: list) -> float:
    if not route_indices:
        return 0.0
        
    total_distance = 0.0
    
    total_distance += distance_matrix[0][route_indices[0]]
    
    for i in range(len(route_indices) - 1):
        total_distance += distance_matrix[route_indices[i]][route_indices[i+1]]
        
    return total_distance

def calculate_fitness(route_indices: list, distance_matrix: list) -> float:
    distance = calculate_route_distance(route_indices, distance_matrix)
    
    if distance == 0:
        return float('inf')
        
    return 1.0 / distance
