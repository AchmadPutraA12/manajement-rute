<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Route extends Model
{
    use HasFactory;

    public const STATUS_OPTIONS = [
        'Aktif',
        'Tertunda',
        'Selesai',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'route_number',
        'driver_id',
        'start_time',
        'estimated_end_time',
        'status',
        'total_distance',
    ];

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Driver::class);
    }

    public function stops(): HasMany
    {
        return $this->hasMany(RouteStop::class)->orderBy('order_index');
    }

    /**
     * @return array<int, array<string, string>>
     */
    public static function getStatusOptions(): array
    {
        return array_map(fn (string $status): array => ['label' => $status, 'value' => $status], self::STATUS_OPTIONS);
    }
}
