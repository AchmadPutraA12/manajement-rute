<?php

namespace App\Http\Controllers;

use App\Models\Driver;
use App\Models\Order;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $driversWithVehicles = Driver::query()
            ->whereHas('vehicles')
            ->with(['vehicles' => fn ($query) => $query->latest()])
            ->get()
            ->map(fn (Driver $driver) => [
                'id' => 'D' . str_pad((string)$driver->id, 3, '0', STR_PAD_LEFT),
                'name' => $driver->name,
                'status' => $this->transformStatus($driver->status),
                'car' => $driver->vehicles->first() 
                    ? $driver->vehicles->first()->name . ' (' . $driver->vehicles->first()->license_plate . ')' 
                    : null,
                'car_name' => $driver->vehicles->first()?->name,
                'car_plate' => $driver->vehicles->first()?->license_plate,
                'phone' => $driver->phone,
            ]);

        return Inertia::render('dashboard', [
            'drivers' => $driversWithVehicles,
            'stats' => [
                'total_orders' => Order::query()->count(),
                'active_routes' => Vehicle::query()->where('status', 'in_use')->count(),
                'completed_orders' => Order::query()->where('status', 'terkirim')->count(),
                'pending_orders' => Order::query()->where('status', 'menunggu')->count(),
            ],
        ]);
    }

    private function transformStatus(string $status): string
    {
        return match ($status) {
            'available' => 'Aktif',
            'on_duty' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            default => 'Aktif',
        };
    }
}
