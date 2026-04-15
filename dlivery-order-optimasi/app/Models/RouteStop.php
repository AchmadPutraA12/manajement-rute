<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RouteStop extends Model
{
    use HasFactory;

    public const STATUS_OPTIONS = [
        'Menunggu',
        'Selesai',
        'Gagal',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'route_id',
        'receiver_name',
        'phone',
        'address',
        'estimated_arrival_time',
        'status',
        'order_index',
    ];

    public function route(): BelongsTo
    {
        return $this->belongsTo(Route::class);
    }

    /**
     * @return array<int, array<string, string>>
     */
    public static function getStatusOptions(): array
    {
        return array_map(fn (string $status): array => ['label' => $status, 'value' => $status], self::STATUS_OPTIONS);
    }
}
