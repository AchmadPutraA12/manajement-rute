<?php

namespace App\Http\Controllers;

use App\Http\Requests\DriverRequest;
use App\Models\Driver;
use App\Models\Route;
use App\Models\Vehicle;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DriverController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));

        $drivers = Driver::query()
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($nestedQuery) use ($search): void {
                    $nestedQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('license_number', 'like', "%{$search}%")
                        ->orWhere('address', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->get();

        return Inertia::render('drivers/index', [
            'drivers' => $drivers->map(fn (Driver $driver, int $index): array => [
                'id' => $driver->id,
                'number' => $index + 1,
                'name' => $driver->name,
                'phone' => $driver->phone,
                'license_number' => $driver->license_number,
                'status' => $driver->status,
                'address' => $driver->address,
                'created_at' => $driver->created_at?->toIso8601String(),
            ])->all(),
            'filters' => [
                'search' => $search,
            ],
            'summary' => [
                'total' => Driver::query()->count(),
                'available' => Driver::query()->where('status', 'available')->count(),
                'on_duty' => Driver::query()->where('status', 'on_duty')->count(),
                'inactive' => Driver::query()->where('status', 'inactive')->count(),
            ],
            'options' => [
                'statuses' => Driver::getStatusOptions(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('drivers/create', [
            'options' => [
                'statuses' => Driver::getStatusOptions(),
            ],
            'defaults' => [
                'status' => 'available',
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(DriverRequest $request): RedirectResponse
    {
        Driver::query()->create($request->validated());

        return to_route('drivers.index')->with('success', 'Driver berhasil ditambahkan.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Driver $driver): Response
    {
        return Inertia::render('drivers/edit', [
            'driver' => [
                'id' => $driver->id,
                'name' => $driver->name,
                'phone' => $driver->phone,
                'license_number' => $driver->license_number,
                'status' => $driver->status,
                'address' => $driver->address,
            ],
            'options' => [
                'statuses' => Driver::getStatusOptions(),
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(DriverRequest $request, Driver $driver): RedirectResponse
    {
        $driver->update($request->validated());

        return to_route('drivers.index')->with('success', 'Driver berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Driver $driver): RedirectResponse
    {
        $hasVehicles = Vehicle::query()->where('driver_id', $driver->id)->exists();
        $hasRoutes = Route::query()->where('driver_id', $driver->id)->exists();

        if ($hasVehicles) {
            return back()->with('error', 'Driver tidak bisa dihapus karena masih terhubung dengan kendaraan.');
        }

        if ($hasRoutes) {
            return back()->with('error', 'Driver tidak bisa dihapus karena masih terhubung dengan rute pengiriman.');
        }

        $driver->delete();

        return to_route('drivers.index')->with('success', 'Driver berhasil dihapus.');
    }
}
