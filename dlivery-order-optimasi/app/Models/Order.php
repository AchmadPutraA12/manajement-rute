<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    public const STATUS_OPTIONS = [
        'menunggu',
        'ditugaskan',
        'dalam_perjalanan',
        'terkirim',
        'dibatalkan',
    ];

    public const PRIORITY_OPTIONS = [
        'rendah',
        'sedang',
        'tinggi',
    ];

    public const COLY_TYPE_OPTIONS = [
        'dus',
        'ikat',
        'plastik',
        'karung',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'order_number',
        'order_date',
        'customer_name',
        'phone',
        'pickup_address',
        'pickup_city',
        'pickup_latitude',
        'pickup_longitude',
        'delivery_address',
        'delivery_city',
        'delivery_latitude',
        'delivery_longitude',
        'status',
        'priority',
        'coly_type',
        'coly_quantity',
        'package_type',
        'notes',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'order_date' => 'datetime',
        'pickup_latitude' => 'decimal:7',
        'pickup_longitude' => 'decimal:7',
        'delivery_latitude' => 'decimal:7',
        'delivery_longitude' => 'decimal:7',
    ];

    public static function generateOrderNumber(CarbonInterface $date): string
    {
        $sequence = static::query()
            ->whereDate('order_date', $date->toDateString())
            ->lockForUpdate()
            ->count() + 1;

        return sprintf('ORD%02d%s', $sequence, $date->format('dm'));
    }
}
