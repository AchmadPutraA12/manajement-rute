<?php

namespace App\Http\Controllers;

use App\Http\Requests\VehicleRequest;
use App\Models\Driver;
use App\Models\Vehicle;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));

        $vehicles = Vehicle::query()
            ->with('driver')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($nestedQuery) use ($search): void {
                    $nestedQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('license_plate', 'like', "%{$search}%")
                        ->orWhere('type', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->get();

        return Inertia::render('vehicles/index', [
            'vehicles' => $vehicles->map(fn (Vehicle $vehicle, int $index): array => $this->transformVehicle($vehicle, $index + 1))->all(),
            'filters' => [
                'search' => $search,
            ],
            'summary' => [
                'total' => Vehicle::query()->count(),
                'available' => Vehicle::query()->where('status', 'available')->count(),
                'in_use' => Vehicle::query()->where('status', 'in_use')->count(),
                'maintenance' => Vehicle::query()->where('status', 'maintenance')->count(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('vehicles/create', [
            'drivers' => Driver::query()->select(['id', 'name'])->get()->map(fn (Driver $driver): array => [
                'label' => $driver->name,
                'value' => (string) $driver->id,
            ])->all(),
            'options' => [
                'statuses' => Vehicle::getStatusOptions(),
                'fuelTypes' => Vehicle::getFuelOptions(),
            ],
            'defaults' => [
                'status' => 'available',
                'fuel_type' => 'Bensin',
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(VehicleRequest $request): RedirectResponse
    {
        Vehicle::query()->create($request->validated());

        return to_route('vehicles.index')->with('success', 'Kendaraan berhasil ditambahkan.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Vehicle $vehicle): Response
    {
        return Inertia::render('vehicles/edit', [
            'vehicle' => $this->transformVehicle($vehicle),
            'drivers' => Driver::query()->select(['id', 'name'])->get()->map(fn (Driver $driver): array => [
                'label' => $driver->name,
                'value' => (string) $driver->id,
            ])->all(),
            'options' => [
                'statuses' => Vehicle::getStatusOptions(),
                'fuelTypes' => Vehicle::getFuelOptions(),
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(VehicleRequest $request, Vehicle $vehicle): RedirectResponse
    {
        $vehicle->update($request->validated());

        return to_route('vehicles.index')->with('success', 'Kendaraan berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Vehicle $vehicle): RedirectResponse
    {
        $vehicle->delete();

        return to_route('vehicles.index')->with('success', 'Kendaraan berhasil dihapus.');
    }

    protected function transformVehicle(Vehicle $vehicle, ?int $number = null): array
    {
        return [
            'id' => $vehicle->id,
            'number' => $number,
            'name' => $vehicle->name,
            'license_plate' => $vehicle->license_plate,
            'type' => $vehicle->type,
            'fuel_type' => $vehicle->fuel_type,
            'status' => $vehicle->status,
            'driver_id' => $vehicle->driver_id ? (string) $vehicle->driver_id : null,
            'driver_name' => $vehicle->driver?->name ?? '-',
            'last_maintenance_at' => $vehicle->last_maintenance_at ? \Illuminate\Support\Carbon::parse($vehicle->last_maintenance_at)->format('Y-m-d') : null,
            'next_maintenance_at' => $vehicle->next_maintenance_at ? \Illuminate\Support\Carbon::parse($vehicle->next_maintenance_at)->format('Y-m-d') : null,
            'created_at' => $vehicle->created_at?->toIso8601String(),
        ];
    }
}
