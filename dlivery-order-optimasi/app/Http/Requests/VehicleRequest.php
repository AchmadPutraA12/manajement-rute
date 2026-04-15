<?php

namespace App\Http\Requests;

use App\Models\Vehicle;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VehicleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string|Rule>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'license_plate' => [
                'required',
                'string',
                'max:20',
                Rule::unique('vehicles', 'license_plate')->ignore($this->route('vehicle')),
            ],
            'type' => ['required', 'string', 'max:100'],
            'fuel_type' => ['required', 'string', Rule::in(Vehicle::FUEL_OPTIONS)],
            'status' => ['required', 'string', Rule::in(Vehicle::STATUS_OPTIONS)],
            'driver_id' => ['required', 'exists:drivers,id'],
            'last_maintenance_at' => ['nullable', 'date'],
            'next_maintenance_at' => ['nullable', 'date'],
        ];
    }
}
