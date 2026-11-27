<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('roles')) {
            return;
        }

        $replacements = [
            'owner' => 'petani',
            'plantation_manager' => 'petani',
            'farmer' => 'tenaga_kerja',
        ];

        foreach ($replacements as $legacyName => $replacementName) {
            $legacy = DB::table('roles')->where('name', $legacyName)->first();
            if (! $legacy) {
                continue;
            }

            $replacement = DB::table('roles')->where('name', $replacementName)->first();
            if ($replacement && Schema::hasTable('user_roles')) {
                $userIds = DB::table('user_roles')->where('role_id', $legacy->id)->pluck('user_id');
                foreach ($userIds as $userId) {
                    DB::table('user_roles')->insertOrIgnore([
                        'user_id' => $userId,
                        'role_id' => $replacement->id,
                    ]);
                }
            }

            if (Schema::hasTable('user_roles')) {
                DB::table('user_roles')->where('role_id', $legacy->id)->delete();
            }
            if (Schema::hasTable('role_permissions')) {
                DB::table('role_permissions')->where('role_id', $legacy->id)->delete();
            }
            DB::table('roles')->where('id', $legacy->id)->delete();
        }
    }

    public function down(): void
    {
        // Deleted legacy role records cannot be restored without their original IDs and assignments.
    }
};
