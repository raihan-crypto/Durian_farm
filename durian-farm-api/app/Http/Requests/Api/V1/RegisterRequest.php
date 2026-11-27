<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Account-first registration per PRD_KEBUN_DAN_WILAYAH.md §4.1 & DESIGN_SPEC.md v1.1 §4.1:
     * Owner registration creates the account & Owner profile without requiring Desa/Blok/Kebun up front.
     * Optional initial territory fields remain accepted for backward compatibility when explicitly supplied.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $role = (string) $this->input('role', 'owner');
        $isOwner = $role === 'owner';
        $isVillageGov = $role === 'pemerintah_desa';

        $rules = [
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['required', 'string', Rule::in(['owner', 'tenaga_kerja', 'pemerintah_desa'])],
            'device_name' => ['nullable', 'string', 'max:100'],
        ];

        if ($isVillageGov) {
            $rules['village_id'] = ['required', 'uuid', 'exists:villages,id'];
        }

        if ($isOwner) {
            $rules['owner_type'] = ['nullable', 'string', Rule::in(['individual', 'organization', 'cooperative'])];
            $rules['address'] = ['nullable', 'string', 'max:500'];

            // Optional territory onboarding (only validated when caller explicitly sends garden data)
            $hasGarden = $this->filled('garden.name');
            $rules['village_id'] = ['nullable', 'uuid', 'exists:villages,id'];
            $rules['village'] = ['nullable', 'array'];
            $rules['village.name'] = ['nullable', 'string', 'max:150'];
            $rules['village.district'] = ['nullable', 'string', 'max:150'];
            $rules['village.regency'] = ['nullable', 'string', 'max:150'];
            $rules['village.province'] = ['nullable', 'string', 'max:150'];

            $rules['block_id'] = ['nullable', 'uuid', 'exists:blocks,id'];
            $rules['block'] = ['nullable', 'array'];
            $rules['block.name'] = ['nullable', 'string', 'max:100'];
            $rules['block.area_hectares'] = ['nullable', 'numeric', 'min:0', 'max:99999999.9999'];
            $rules['block.description'] = ['nullable', 'string', 'max:1000'];

            $rules['garden'] = ['nullable', 'array'];
            $rules['garden.name'] = ['nullable', 'string', 'max:150'];
            $rules['garden.area_hectares'] = ['nullable', 'numeric', 'min:0', 'max:99999999.9999'];
            $rules['garden.ownership_type'] = ['nullable', 'string', Rule::in(['individual', 'joint', 'cooperative', 'company'])];
            $rules['garden.address'] = ['nullable', 'string', 'max:500'];
            $rules['garden.description'] = ['nullable', 'string', 'max:1000'];

            if ($hasGarden) {
                $rules['village_id'] = ['nullable', 'uuid', 'exists:villages,id', 'required_without:village.name'];
                $rules['village.name'] = ['required_without:village_id', 'nullable', 'string', 'max:150'];
                $rules['block_id'] = ['nullable', 'uuid', 'exists:blocks,id', 'required_without:block.name'];
                $rules['block.name'] = ['required_without:block_id', 'nullable', 'string', 'max:100'];
            }
        }

        return $rules;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal terdiri dari 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
            'role.in' => 'Peran yang dipilih tidak diizinkan untuk registrasi mandiri.',
            'village_id.required' => 'Pilih desa untuk akun Pemerintah Desa.',
            'village_id.required_without' => 'Pilih desa yang ada atau isi nama desa baru.',
            'village.name.required_without' => 'Nama desa wajib diisi jika menambah desa baru.',
            'block_id.required_without' => 'Pilih blok yang ada atau isi nama blok baru.',
            'block.name.required_without' => 'Nama blok wajib diisi jika menambah blok baru.',
        ];
    }
}
