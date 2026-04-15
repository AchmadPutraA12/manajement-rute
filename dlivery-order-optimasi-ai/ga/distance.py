import math

def haversine_distance(lat1, lon1, lat2, lon2):
    R = 6371.0

    dLat = math.radians(lat2 - lat1)
    dLon = math.radians(lon2 - lon1)

    a = math.sin(dLat / 2) * math.sin(dLat / 2) + \
        math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * \
        math.sin(dLon / 2) * math.sin(dLon / 2)
        
    c = 2 * math.asin(math.sqrt(a))
    distance = R * c
    return distance

def create_distance_matrix(depot: dict, orders: list):
    nodes = [{'lat': depot['lat'], 'lng': depot['lng']}]
    for o in orders:
        nodes.append({'lat': o.lat, 'lng': o.lng})
        
    n = len(nodes)
    matrix = [[0.0] * n for _ in range(n)]
    
    for i in range(n):
        for j in range(n):
            if i != j:
                matrix[i][j] = haversine_distance(
                    nodes[i]['lat'], nodes[i]['lng'],
                    nodes[j]['lat'], nodes[j]['lng']
                )
                
    return matrix
