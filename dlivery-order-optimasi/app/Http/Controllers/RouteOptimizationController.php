<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Vehicle;
use Inertia\Inertia;
use Inertia\Response;

class RouteOptimizationController extends Controller
{
    public function index(): Response
    {
        $pendingOrders = Order::query()
            ->where('status', 'menunggu')
            ->latest('order_date')
            ->latest('id')
            ->get()
            ->values();

        $availableVehicles = Vehicle::query()
            ->with('driver')
            ->where('status', 'available')
            ->orderBy('name')
            ->get();

        return Inertia::render('route-optimization/index', [
            'orders' => $pendingOrders->map(fn (Order $order, int $index): array => [
                'id' => $order->id,
                'number' => $index + 1,
                'order_number' => $order->order_number,
                'customer_name' => $order->customer_name,
                'phone' => $order->phone,
                'pickup_address' => $order->pickup_address,
                'pickup_city' => $order->pickup_city,
                'delivery_address' => $order->delivery_address,
                'delivery_city' => $order->delivery_city,
                'delivery_latitude' => $order->delivery_latitude ? (float) $order->delivery_latitude : null,
                'delivery_longitude' => $order->delivery_longitude ? (float) $order->delivery_longitude : null,
                'priority' => $order->priority,
                'coly_quantity' => $order->coly_quantity,
                'coly_type' => $order->coly_type,
                'package_type' => $order->package_type,
                'status' => $order->status,
                'weight_label' => sprintf('%d %s', $order->coly_quantity, $order->coly_type),
            ])->all(),
            'vehicles' => $availableVehicles->map(fn (Vehicle $vehicle): array => [
                'label' => trim($vehicle->name.' - '.$vehicle->license_plate),
                'value' => (string) $vehicle->id,
                'driver_name' => $vehicle->driver?->name ?? 'Belum ada driver',
                'type' => $vehicle->type,
            ])->all(),
            'defaults' => [
                'population_size' => 30,
                'max_generations' => 100,
                'crossover_rate' => 0.8,
                'mutation_rate' => 0.1,
            ],
            'summary' => [
                'pending_orders' => $pendingOrders->count(),
                'available_vehicles' => $availableVehicles->count(),
            ],
        ]);
    }

    public function optimize(\Illuminate\Http\Request $request)
    {
        $validated = $request->validate([
            'order_ids' => ['required', 'array'],
            'order_ids.*' => ['integer', 'exists:orders,id'],
            'vehicle_id' => ['nullable'], // Validate vehicle as well
            'params' => ['required', 'array'],
        ]);

        $orders = Order::whereIn('id', $validated['order_ids'])->get();

        $data = [
            'depot' => [
                'lat' => -7.25,
                'lng' => 112.75,
            ],
            'orders' => $orders->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'lat' => (float) ($order->delivery_latitude ?? -7.25),
                    'lng' => (float) ($order->delivery_longitude ?? 112.75),
                    'priority' => $order->priority,
                    'coly_quantity' => $order->coly_quantity,
                ];
            })->all(),
            'params' => $validated['params'],
        ];

        try {
            $response = \Illuminate\Support\Facades\Http::post(env('APP_API_URL') . '/api/optimize', $data);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'status' => 'error', 
                'message' => 'Gagal mengoptimasi rute via API AI: ' . $response->body()
            ], 500);
            
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error', 
                'message' => 'Koneksi ke API AI gagal. Pastikan web-ai sedang berjalan (Flask port 5000).'
            ], 500);
        }
    }
}
