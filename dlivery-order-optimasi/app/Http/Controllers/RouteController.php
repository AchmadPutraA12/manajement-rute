<?php

namespace App\Http\Controllers;

use App\Http\Requests\RouteRequest;
use App\Models\Driver;
use App\Models\Route;
use App\Models\RouteStop;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class RouteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));

        $routes = Route::query()
            ->with(['driver', 'stops'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where('route_number', 'like', "%{$search}%")
                    ->orWhereHas('driver', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->latest()
            ->get();

        return Inertia::render('routes/index', [
            'routes' => $routes->map(fn (Route $route): array => [
                'id' => $route->id,
                'route_number' => $route->route_number,
                'driver_name' => $route->driver?->name ?? 'N/A',
                'start_time' => substr($route->start_time, 0, 5),
                'estimated_end_time' => substr($route->estimated_end_time, 0, 5),
                'status' => $route->status,
                'total_distance' => $route->total_distance,
                'total_stops' => $route->stops->count(),
                'completed_stops' => $route->stops->where('status', 'Selesai')->count(),
                'progress_percent' => $route->stops->count() > 0 
                    ? round(($route->stops->where('status', 'Selesai')->count() / $route->stops->count()) * 100) 
                    : 0,
            ])->all(),
            'filters' => [
                'search' => $search,
            ],
            'summary' => [
                'total_routes' => Route::query()->count(),
                'active_routes' => Route::query()->where('status', 'Aktif')->count(),
                'completed_routes' => Route::query()->where('status', 'Selesai')->count(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('routes/create', [
            'drivers' => Driver::query()->select(['id', 'name'])->get()->map(fn (Driver $driver): array => [
                'label' => $driver->name,
                'value' => (string) $driver->id,
            ])->all(),
            'options' => [
                'route_statuses' => Route::getStatusOptions(),
                'stop_statuses' => RouteStop::getStatusOptions(),
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(RouteRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $route = Route::query()->create($request->safe()->except('stops'));
            
            if ($request->has('stops') && is_array($request->stops)) {
                foreach ($request->stops as $stopData) {
                    $route->stops()->create($stopData);
                }
            }
        });

        return to_route('routes.index')->with('success', 'Rute berhasil ditambahkan.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Route $route): Response
    {
        return Inertia::render('routes/edit', [
            'route' => [
                'id' => $route->id,
                'route_number' => $route->route_number,
                'driver_id' => (string) $route->driver_id,
                'start_time' => substr($route->start_time, 0, 5),
                'estimated_end_time' => substr($route->estimated_end_time, 0, 5),
                'status' => $route->status,
                'total_distance' => $route->total_distance,
                'stops' => $route->stops->map(fn (RouteStop $stop): array => [
                    'id' => $stop->id,
                    'receiver_name' => $stop->receiver_name,
                    'phone' => $stop->phone,
                    'address' => $stop->address,
                    'estimated_arrival_time' => substr($stop->estimated_arrival_time, 0, 5),
                    'status' => $stop->status,
                    'order_index' => $stop->order_index,
                ])->all(),
            ],
            'drivers' => Driver::query()->select(['id', 'name'])->get()->map(fn (Driver $driver): array => [
                'label' => $driver->name,
                'value' => (string) $driver->id,
            ])->all(),
            'options' => [
                'route_statuses' => Route::getStatusOptions(),
                'stop_statuses' => RouteStop::getStatusOptions(),
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(RouteRequest $request, Route $route): RedirectResponse
    {
        DB::transaction(function () use ($request, $route) {
            $route->update($request->safe()->except('stops'));
            
            $existingStopIds = $route->stops()->pluck('id')->toArray();
            $requestStopIds = [];

            if ($request->has('stops') && is_array($request->stops)) {
                foreach ($request->stops as $stopData) {
                    if (isset($stopData['id'])) {
                        $requestStopIds[] = $stopData['id'];
                        $route->stops()->where('id', $stopData['id'])->update($stopData);
                    } else {
                        $newStop = $route->stops()->create($stopData);
                        $requestStopIds[] = $newStop->id;
                    }
                }
            }

            // Delete stops that are not in the request
            $stopsToDelete = array_diff($existingStopIds, $requestStopIds);
            if (!empty($stopsToDelete)) {
                RouteStop::destroy($stopsToDelete);
            }
        });

        return to_route('routes.index')->with('success', 'Rute berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Route $route): RedirectResponse
    {
        $route->delete();

        return to_route('routes.index')->with('success', 'Rute berhasil dihapus.');
    }
}
