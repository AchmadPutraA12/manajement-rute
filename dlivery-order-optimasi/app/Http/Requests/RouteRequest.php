<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RouteRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $routeId = $this->route('route') instanceof \App\Models\Route 
            ? $this->route('route')->id 
            : $this->route('route');

        return [
            'route_number' => [
                'required', 
                'string', 
                'max:255', 
                Rule::unique('routes', 'route_number')->ignore($routeId)
            ],
            'driver_id' => ['required', 'exists:drivers,id'],
            'start_time' => ['required', 'string'],
            'estimated_end_time' => ['required', 'string'],
            'status' => ['required', 'string', 'in:Aktif,Tertunda,Selesai'],
            'total_distance' => ['required', 'string', 'max:255'],
            'stops' => ['nullable', 'array'],
            'stops.*.id' => ['nullable', 'exists:route_stops,id'],
            'stops.*.receiver_name' => ['required', 'string', 'max:255'],
            'stops.*.phone' => ['required', 'string', 'max:255'],
            'stops.*.address' => ['required', 'string'],
            'stops.*.estimated_arrival_time' => ['required', 'string'],
            'stops.*.status' => ['required', 'string', 'in:Menunggu,Selesai,Gagal'],
            'stops.*.order_index' => ['required', 'integer'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'unique' => ':attribute sudah digunakan.',
            'exists' => ':attribute tidak valid.',
            'date_format' => 'Format :attribute tidak valid.',
            'in' => ':attribute yang dipilih tidak valid.',
            'string' => ':attribute harus berupa teks.',
            'max' => ':attribute tidak boleh lebih dari :max karakter.',
            'integer' => ':attribute harus berupa angka.',
        ];
    }

    public function attributes(): array
    {
        return [
            'route_number' => 'Nomor Rute',
            'driver_id' => 'Driver',
            'start_time' => 'Waktu Mulai',
            'estimated_end_time' => 'Estimasi Selesai',
            'status' => 'Status',
            'total_distance' => 'Total Jarak',
            'stops.*.receiver_name' => 'Nama Penerima',
            'stops.*.phone' => 'Telepon',
            'stops.*.address' => 'Alamat',
            'stops.*.estimated_arrival_time' => 'Estimasi Waktu',
            'stops.*.status' => 'Status',
        ];
    }
}
