<?php

namespace App\Http\Requests;

use App\Models\Driver;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DriverRequest extends FormRequest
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
            'phone' => ['required', 'string', 'max:20'],
            'license_number' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('drivers', 'license_number')->ignore($this->route('driver')),
            ],
            'status' => ['required', 'string', Rule::in(Driver::STATUS_OPTIONS)],
            'address' => ['nullable', 'string'],
        ];
    }
}
