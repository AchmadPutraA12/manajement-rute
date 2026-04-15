from flask import Flask, jsonify, request
from flask_cors import CORS
from ga.models import OrderNode
from ga.algorithm import RouteOptimizerGA
import time

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({
        "message": "GA Route Optimization API is running!"
    })

@app.route('/api/optimize', methods=['POST'])
def optimize_route():
    try:
        data = request.json
        if not data or 'depot' not in data or 'orders' not in data:
            return jsonify({"status": "error", "message": "Invalid request payload"}), 400
            
        depot = data['depot']
        raw_orders = data['orders']
        params = data.get('params', {})
        
        orders = []
        for o in raw_orders:
            orders.append(OrderNode(
                id=o['id'],
                lat=o.get('lat', o.get('delivery_latitude')),
                lng=o.get('lng', o.get('delivery_longitude')),
                priority=o.get('priority', 'sedang'),
                weight=o.get('coly_quantity', 1.0),
                order_number=o.get('order_number', f"CMD-{o['id']}")
            ))
            
        if not orders:
            return jsonify({"status": "error", "message": "List orders kosong atau tidak valid"}), 400
            
        pop_size = int(params.get('population_size', 30))
        max_gen = int(params.get('max_generations', 100))
        c_rate = float(params.get('crossover_rate', 0.8))
        m_rate = float(params.get('mutation_rate', 0.1))
        
        start_time = time.time()
        
        optimizer = RouteOptimizerGA(
            depot=depot,
            orders=orders,
            pop_size=pop_size,
            max_gen=max_gen,
            crossover_rate=c_rate,
            mutation_rate=m_rate
        )
        
        result = optimizer.optimize()
        
        end_time = time.time()
        
        optimized_route = []
        for i, order in enumerate(result.best_route):
            optimized_route.append({
                "sequence": i + 1,
                "order_id": order.id,
                "order_number": order.order_number,
                "lat": order.lat,
                "lng": order.lng,
                "priority": order.priority
            })
            
        return jsonify({
            "status": "success",
            "data": {
                "optimized_route": optimized_route,
                "total_distance_km": round(result.total_distance_km, 2),
                "best_fitness": result.best_fitness,
                "generations_log": result.generations_log,
                "execution_time_ms": int((end_time - start_time) * 1000)
            }
        })
        
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)