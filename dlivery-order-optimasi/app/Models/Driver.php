<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Driver extends Model
{
    use HasFactory;

    public const STATUS_OPTIONS = [
        'available',
        'on_duty',
        'inactive',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'phone',
        'license_number',
        'status',
        'address',
    ];

    /**
     * @return array<int, array<string, string>>
     */
    public static function getStatusOptions(): array
    {
        return [
            ['label' => 'Tersedia', 'value' => 'available'],
            ['label' => 'Sedang Bertugas', 'value' => 'on_duty'],
            ['label' => 'Nonaktif', 'value' => 'inactive'],
        ];
    }

    public function vehicles(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Vehicle::class);
    }
}
