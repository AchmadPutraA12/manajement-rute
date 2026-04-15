<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vehicle extends Model
{
    use HasFactory;

    public const STATUS_OPTIONS = [
        'available',
        'in_use',
        'maintenance',
    ];

    public const FUEL_OPTIONS = [
        'Bensin',
        'Diesel',
        'Listrik',
        'Hybrid',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'license_plate',
        'type',
        'fuel_type',
        'status',
        'driver_id',
        'last_maintenance_at',
        'next_maintenance_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'last_maintenance_at' => 'datetime',
        'next_maintenance_at' => 'datetime',
    ];

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Driver::class);
    }

    /**
     * @return array<int, array<string, string>>
     */
    public static function getStatusOptions(): array
    {
        return [
            ['label' => 'Tersedia', 'value' => 'available'],
            ['label' => 'Sedang Digunakan', 'value' => 'in_use'],
            ['label' => 'Maintenance', 'value' => 'maintenance'],
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    public static function getFuelOptions(): array
    {
        return array_map(fn (string $fuel): array => ['label' => $fuel, 'value' => $fuel], self::FUEL_OPTIONS);
    }
}
