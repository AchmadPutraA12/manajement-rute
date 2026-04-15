<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DriverController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\RouteController;
use App\Http\Controllers\RouteOptimizationController;
use App\Http\Controllers\VehicleController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::resource('orders', OrderController::class);
    Route::resource('drivers', DriverController::class);
    Route::resource('vehicles', VehicleController::class);
    Route::resource('routes', RouteController::class);
    Route::get('route-optimization', [RouteOptimizationController::class, 'index'])->name('route-optimization.index');
    Route::post('route-optimization/optimize', [RouteOptimizationController::class, 'optimize'])->name('route-optimization.optimize');
});

require __DIR__.'/settings.php';
