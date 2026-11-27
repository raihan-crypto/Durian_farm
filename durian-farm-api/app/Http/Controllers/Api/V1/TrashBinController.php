<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ActivityPhoto;
use App\Models\AgriculturalProduct;
use App\Models\AuditLog;
use App\Models\Block;
use App\Models\DurianVariety;
use App\Models\Farmer;
use App\Models\Garden;
use App\Models\Owner;
use App\Models\ProductCategory;
use App\Models\Tree;
use App\Models\User;
use App\Models\Village;
use App\Services\PhotoStorageService;
use App\Traits\ApiResponse;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class TrashBinController extends Controller
{
    use ApiResponse;

    /**
     * Allowed entity keys mapped to model classes and labels.
     *
     * @var array<string, array{class: class-string<Model>, label: string}>
     */
    private const ENTITY_MAP = [
        'villages' => ['class' => Village::class, 'label' => 'Desa'],
        'blocks' => ['class' => Block::class, 'label' => 'Blok'],
        'gardens' => ['class' => Garden::class, 'label' => 'Kebun'],
        'trees' => ['class' => Tree::class, 'label' => 'Pohon Durian'],
        'varieties' => ['class' => DurianVariety::class, 'label' => 'Varietas Durian'],
        'users' => ['class' => User::class, 'label' => 'Pengguna'],
        'owners' => ['class' => Owner::class, 'label' => 'Pemilik Kebun'],
        'farmers' => ['class' => Farmer::class, 'label' => 'Tenaga Kerja'],
        'products' => ['class' => AgriculturalProduct::class, 'label' => 'Produk Pertanian'],
        'categories' => ['class' => ProductCategory::class, 'label' => 'Kategori Produk'],
        'photos' => ['class' => ActivityPhoto::class, 'label' => 'Foto Dokumentasi'],
    ];

    /**
     * Ensure strictly super_admin access per PRD_SISTEM_DURIAN_FARM §4.9 & BUSINESS_RULES_PRODUCT_DRAFT §7.
     */
    protected function ensureSuperAdmin(Request $request): ?JsonResponse
    {
        $user = $request->user();
        if (! $user || ! $user->hasRole('super_admin')) {
            return $this->errorResponse('Akses Trash Bin hanya tersedia untuk Super Administrator', 403);
        }

        return null;
    }

    /**
     * List soft-deleted records with summary counts and dependency guard status.
     */
    public function index(Request $request): JsonResponse
    {
        if ($denied = $this->ensureSuperAdmin($request)) {
            return $denied;
        }

        $filterEntity = $request->filled('entity') ? $request->string('entity')->toString() : null;
        if ($filterEntity !== null && ! isset(self::ENTITY_MAP[$filterEntity])) {
            return $this->errorResponse('Jenis entitas Trash Bin tidak valid', 422);
        }

        $summary = [];
        foreach (self::ENTITY_MAP as $key => $meta) {
            $class = $meta['class'];
            $summary[$key] = (int) $class::onlyTrashed()->count();
        }

        $items = [];
        $targetEntities = $filterEntity !== null
            ? [$filterEntity => self::ENTITY_MAP[$filterEntity]]
            : self::ENTITY_MAP;

        foreach ($targetEntities as $entityKey => $meta) {
            $class = $meta['class'];
            $records = $class::onlyTrashed()->latest('deleted_at')->limit(25)->get();

            foreach ($records as $record) {
                $deletedAt = $record->deleted_at ? Carbon::parse($record->deleted_at) : now();
                $daysLeft = max(0, 30 - (int) $deletedAt->diffInDays(now()));
                $deps = $this->getActiveDependencyDescriptions($record);
                $displayName = $record->name
                    ?? $record->tree_name
                    ?? $record->tree_code
                    ?? $record->tree_identity_number
                    ?? $record->email
                    ?? (string) $record->getKey();

                $items[] = [
                    'entity' => $entityKey,
                    'entity_label' => $meta['label'],
                    'id' => (string) $record->getKey(),
                    'name' => (string) $displayName,
                    'code' => $record->village_code
                        ?? $record->block_code
                        ?? $record->garden_code
                        ?? $record->tree_identity_number
                        ?? $record->tree_code
                        ?? null,
                    'parent_label' => $this->resolveParentLabel($record),
                    'deleted_at' => $deletedAt->toISOString(),
                    'days_left' => $daysLeft,
                    'dependencies' => $deps,
                    'can_force_delete' => empty($deps),
                ];
            }
        }

        usort($items, fn (array $a, array $b) => strcmp((string) $b['deleted_at'], (string) $a['deleted_at']));

        return $this->successResponse([
            'summary' => $summary,
            'retention_days' => 30,
            'items' => array_slice($items, 0, 100),
        ], 'Daftar data terhapus berhasil dimuat');
    }

    /**
     * Restore a soft-deleted record within retention period, checking parent & uniqueness conflicts (FR-TG-12).
     */
    public function restore(Request $request, string $entity, string $id): JsonResponse
    {
        if ($denied = $this->ensureSuperAdmin($request)) {
            return $denied;
        }

        if (! isset(self::ENTITY_MAP[$entity])) {
            return $this->errorResponse('Jenis entitas tidak diizinkan untuk dipulihkan', 422);
        }

        $meta = self::ENTITY_MAP[$entity];
        $class = $meta['class'];
        $record = $class::onlyTrashed()->find($id);

        if (! $record) {
            return $this->errorResponse('Data terhapus tidak ditemukan', 404);
        }

        if ($conflictMessage = $this->detectRestoreConflict($record)) {
            return $this->errorResponse($conflictMessage, 422);
        }

        try {
            DB::transaction(function () use ($record, $request): void {
                $record->restore();

                AuditLog::create([
                    'user_id' => $request->user()?->id,
                    'action' => 'restored',
                    'table_name' => $record->getTable(),
                    'record_id' => (string) $record->getKey(),
                    'old_values' => ['deleted_at' => (string) $record->getOriginal('deleted_at')],
                    'new_values' => [
                        'restored_by' => $request->user()?->email,
                        'source' => 'api_trash_bin',
                    ],
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ]);
            });
        } catch (ValidationException $e) {
            $firstError = collect($e->errors())->flatten()->first();

            return $this->errorResponse(
                $firstError ?: 'Data belum dapat dipulihkan karena kode/nama sudah digunakan. Periksa data aktif terlebih dahulu.',
                422,
                $e->errors()
            );
        } catch (QueryException $e) {
            Log::warning('TrashBinController restore conflict', [
                'entity' => $entity,
                'record_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return $this->errorResponse(
                'Data belum dapat dipulihkan karena kode/nama sudah digunakan atau induk terkait tidak tersedia. Periksa data aktif terlebih dahulu.',
                422
            );
        }

        $name = $record->name ?? $record->tree_code ?? $record->tree_identity_number ?? (string) $record->getKey();

        return $this->successResponse([
            'entity' => $entity,
            'id' => (string) $record->getKey(),
            'name' => $name,
        ], 'Data berhasil dipulihkan.');
    }

    /**
     * Permanently delete a soft-deleted record after passing dependency guards.
     */
    public function forceDelete(Request $request, string $entity, string $id): JsonResponse
    {
        if ($denied = $this->ensureSuperAdmin($request)) {
            return $denied;
        }

        if (! isset(self::ENTITY_MAP[$entity])) {
            return $this->errorResponse('Jenis entitas tidak diizinkan untuk dihapus permanen', 422);
        }

        $meta = self::ENTITY_MAP[$entity];
        $class = $meta['class'];
        $record = $class::onlyTrashed()->find($id);

        if (! $record) {
            return $this->errorResponse('Data terhapus tidak ditemukan', 404);
        }

        $dependencies = $this->getActiveDependencyDescriptions($record);
        if (! empty($dependencies)) {
            $depsList = implode(', ', $dependencies);

            return $this->errorResponse(
                "Data tidak dapat dihapus permanen karena masih memiliki ketergantungan aktif ({$depsList}). Hapus atau pindahkan data turunan terlebih dahulu.",
                422
            );
        }

        try {
            $mediaPathsToDelete = [];
            if ($record instanceof ActivityPhoto) {
                if ($record->file_path) {
                    $mediaPathsToDelete[] = $record->file_path;
                }
                if ($record->thumbnail_path) {
                    $mediaPathsToDelete[] = $record->thumbnail_path;
                }
            }

            DB::transaction(function () use ($record, $request): void {
                $safeOldValues = array_diff_key(
                    $record->getAttributes(),
                    array_flip(['password', 'remember_token'])
                );

                AuditLog::create([
                    'user_id' => $request->user()?->id,
                    'action' => 'force_deleted',
                    'table_name' => $record->getTable(),
                    'record_id' => (string) $record->getKey(),
                    'old_values' => $safeOldValues,
                    'new_values' => [
                        'force_deleted_by' => $request->user()?->email,
                        'source' => 'api_trash_bin',
                    ],
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ]);

                $record->forceDelete();
            });

            if (! empty($mediaPathsToDelete)) {
                $photoStorage = app(PhotoStorageService::class);
                foreach ($mediaPathsToDelete as $path) {
                    $photoStorage->deleteFile($path);
                }
            }

            return $this->successResponse(null, "Data {$meta['label']} telah dimusnahkan secara permanen");
        } catch (\Throwable $e) {
            Log::error('TrashBinController forceDelete failed', [
                'entity' => $entity,
                'record_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return $this->errorResponse('Terjadi kesalahan sistem saat menghapus data permanen', 500);
        }
    }

    /**
     * Trigger retention pruning of soft-deleted records older than retention threshold.
     */
    public function prune(Request $request): JsonResponse
    {
        if ($denied = $this->ensureSuperAdmin($request)) {
            return $denied;
        }

        Artisan::call('durian:prune-soft-deleted');
        $output = trim(Artisan::output());

        return $this->successResponse([
            'summary' => $output ?: 'Pemangkasan data soft-delete > 30 hari selesai dijalankan.',
        ], 'Pemangkasan otomatis data melewati masa retensi selesai dijalankan');
    }

    /**
     * Describe active/trashed child dependencies that block permanent deletion.
     *
     * @return array<int, string>
     */
    protected function getActiveDependencyDescriptions(Model $record): array
    {
        $deps = [];

        if ($record instanceof Village) {
            $count = $record->blocks()->withTrashed()->count();
            if ($count > 0) {
                $deps[] = "{$count} blok";
            }
        } elseif ($record instanceof Block) {
            $count = $record->gardens()->withTrashed()->count();
            if ($count > 0) {
                $deps[] = "{$count} kebun";
            }
        } elseif ($record instanceof Garden) {
            $treesCount = $record->trees()->withTrashed()->count();
            if ($treesCount > 0) {
                $deps[] = "{$treesCount} pohon durian";
            }
            $seasonsCount = $record->harvestSeasons()->withTrashed()->count();
            if ($seasonsCount > 0) {
                $deps[] = "{$seasonsCount} musim panen";
            }
            $sessionsCount = $record->harvestSessions()->withTrashed()->count();
            if ($sessionsCount > 0) {
                $deps[] = "{$sessionsCount} sesi panen";
            }
            $recordsCount = $record->harvestRecords()->withTrashed()->count();
            if ($recordsCount > 0) {
                $deps[] = "{$recordsCount} catatan panen";
            }
            $areasCount = $record->monitoringAreas()->count();
            if ($areasCount > 0) {
                $deps[] = "{$areasCount} area monitoring";
            }
            $ownersCount = $record->gardenOwners()->count();
            if ($ownersCount > 0) {
                $deps[] = "{$ownersCount} kepemilikan kebun";
            }
            $farmersCount = $record->gardenFarmers()->count();
            if ($farmersCount > 0) {
                $deps[] = "{$farmersCount} penugasan petani";
            }
        } elseif ($record instanceof Tree) {
            $measurementsCount = $record->measurements()->withTrashed()->count();
            if ($measurementsCount > 0) {
                $deps[] = "{$measurementsCount} pengukuran pohon";
            }
            $harvestCount = $record->harvestRecords()->withTrashed()->count();
            if ($harvestCount > 0) {
                $deps[] = "{$harvestCount} catatan panen";
            }
            $fertilizationCount = $record->fertilizationRecords()->withTrashed()->count();
            if ($fertilizationCount > 0) {
                $deps[] = "{$fertilizationCount} catatan pemupukan";
            }
            $sprayingCount = $record->sprayingRecords()->withTrashed()->count();
            if ($sprayingCount > 0) {
                $deps[] = "{$sprayingCount} catatan penyemprotan";
            }
            $floweringCount = $record->floweringRecords()->withTrashed()->count();
            if ($floweringCount > 0) {
                $deps[] = "{$floweringCount} catatan pembungaan";
            }
            $fruitCount = $record->fruitDevelopmentRecords()->withTrashed()->count();
            if ($fruitCount > 0) {
                $deps[] = "{$fruitCount} catatan perkembangan buah";
            }
            $photosCount = $record->photos()->withTrashed()->count();
            if ($photosCount > 0) {
                $deps[] = "{$photosCount} foto pohon";
            }
        } elseif ($record instanceof AgriculturalProduct) {
            $fertCount = $record->fertilizationItems()->withTrashed()->count();
            if ($fertCount > 0) {
                $deps[] = "{$fertCount} item pemupukan";
            }
            $sprayCount = $record->sprayingItems()->withTrashed()->count();
            if ($sprayCount > 0) {
                $deps[] = "{$sprayCount} item penyemprotan";
            }
        } elseif ($record instanceof ProductCategory) {
            $prodCount = $record->products()->withTrashed()->count();
            if ($prodCount > 0) {
                $deps[] = "{$prodCount} produk pertanian";
            }
        } elseif ($record instanceof DurianVariety) {
            $treesCount = $record->trees()->withTrashed()->count();
            if ($treesCount > 0) {
                $deps[] = "{$treesCount} pohon durian";
            }
        } elseif ($record instanceof Farmer) {
            $gardenCount = $record->gardenFarmers()->count();
            if ($gardenCount > 0) {
                $deps[] = "{$gardenCount} penugasan kebun";
            }
            $blockCount = $record->blockFarmers()->count();
            if ($blockCount > 0) {
                $deps[] = "{$blockCount} penugasan blok";
            }
        } elseif ($record instanceof Owner) {
            $gardenCount = $record->gardenOwners()->count();
            if ($gardenCount > 0) {
                $deps[] = "{$gardenCount} kepemilikan kebun";
            }
        }

        return $deps;
    }

    /**
     * Resolve readable parent hierarchy context for Trash Bin rows (Design Spec §5).
     */
    protected function resolveParentLabel(Model $record): ?string
    {
        if ($record instanceof Village) {
            $parts = array_values(array_filter([$record->district ? "Kec. {$record->district}" : null, $record->regency]));

            return ! empty($parts) ? implode(', ', $parts) : null;
        }

        if ($record instanceof Block) {
            $village = Village::withTrashed()->find($record->village_id);
            if (! $village) {
                return null;
            }

            return 'Desa '.$village->name.($village->trashed() ? ' (terhapus)' : '');
        }

        if ($record instanceof Garden) {
            $block = Block::withTrashed()->find($record->block_id);
            if (! $block) {
                return null;
            }
            $village = Village::withTrashed()->find($block->village_id);
            $vPart = $village ? 'Desa '.$village->name.($village->trashed() ? ' (terhapus)' : '').' → ' : '';

            return $vPart.'Blok '.$block->name.($block->trashed() ? ' (terhapus)' : '');
        }

        if ($record instanceof Tree) {
            $garden = Garden::withTrashed()->find($record->garden_id);
            if (! $garden) {
                return null;
            }

            return 'Kebun '.$garden->name.($garden->trashed() ? ' (terhapus)' : '');
        }

        if ($record instanceof AgriculturalProduct && $record->category_id) {
            $cat = ProductCategory::withTrashed()->find($record->category_id);

            return $cat ? 'Kategori '.$cat->name.($cat->trashed() ? ' (terhapus)' : '') : null;
        }

        return null;
    }

    /**
     * Check parent status and active duplicate name/code conflicts before restoring (FR-TG-12).
     */
    protected function detectRestoreConflict(Model $record): ?string
    {
        if ($record instanceof Village) {
            $dup = Village::query()
                ->whereRaw('LOWER(TRIM(name)) = ?', [mb_strtolower(trim((string) $record->name))])
                ->whereRaw('LOWER(TRIM(COALESCE(district, ""))) = ?', [mb_strtolower(trim((string) ($record->district ?? '')))])
                ->exists();
            if ($dup) {
                return 'Data belum dapat dipulihkan karena kode/nama desa pada kecamatan tersebut sudah digunakan. Periksa data aktif terlebih dahulu.';
            }
        } elseif ($record instanceof Block) {
            $village = Village::withTrashed()->find($record->village_id);
            if (! $village) {
                return 'Data belum dapat dipulihkan karena Desa induk sudah tidak tersedia.';
            }
            if ($village->trashed()) {
                return "Data belum dapat dipulihkan karena Desa induk (\"{$village->name}\") masih berada di Data Terhapus. Pulihkan Desa induk terlebih dahulu.";
            }
            $dup = Block::query()
                ->where('village_id', $record->village_id)
                ->whereRaw('LOWER(TRIM(name)) = ?', [mb_strtolower(trim((string) $record->name))])
                ->exists();
            if ($dup) {
                return 'Data belum dapat dipulihkan karena kode/nama blok pada desa tersebut sudah digunakan. Periksa data aktif terlebih dahulu.';
            }
        } elseif ($record instanceof Garden) {
            $block = Block::withTrashed()->find($record->block_id);
            if (! $block) {
                return 'Data belum dapat dipulihkan karena Blok induk sudah tidak tersedia.';
            }
            if ($block->trashed()) {
                return "Data belum dapat dipulihkan karena Blok induk (\"{$block->name}\") masih berada di Data Terhapus. Pulihkan Blok induk terlebih dahulu.";
            }
            $village = Village::withTrashed()->find($block->village_id);
            if ($village && $village->trashed()) {
                return "Data belum dapat dipulihkan karena Desa induk (\"{$village->name}\") masih berada di Data Terhapus. Pulihkan Desa induk terlebih dahulu.";
            }
            $dup = Garden::query()
                ->where('block_id', $record->block_id)
                ->whereRaw('LOWER(TRIM(name)) = ?', [mb_strtolower(trim((string) $record->name))])
                ->exists();
            if ($dup) {
                return 'Data belum dapat dipulihkan karena kode/nama kebun pada blok tersebut sudah digunakan. Periksa data aktif terlebih dahulu.';
            }
        } elseif ($record instanceof Tree) {
            $garden = Garden::withTrashed()->find($record->garden_id);
            if (! $garden) {
                return 'Data belum dapat dipulihkan karena Kebun induk sudah tidak tersedia.';
            }
            if ($garden->trashed()) {
                return "Data belum dapat dipulihkan karena Kebun induk (\"{$garden->name}\") masih berada di Data Terhapus. Pulihkan Kebun induk terlebih dahulu.";
            }
            $dup = Tree::query()
                ->where('garden_id', $record->garden_id)
                ->where('tree_code', $record->tree_code)
                ->exists();
            if ($dup) {
                return 'Data belum dapat dipulihkan karena kode pohon pada kebun tersebut sudah digunakan. Periksa data aktif terlebih dahulu.';
            }
        } elseif ($record instanceof DurianVariety) {
            $dup = DurianVariety::query()
                ->where(function ($q) use ($record) {
                    $q->whereRaw('LOWER(TRIM(name)) = ?', [mb_strtolower(trim((string) $record->name))]);
                    if (! empty($record->code)) {
                        $q->orWhereRaw('LOWER(TRIM(code)) = ?', [mb_strtolower(trim((string) $record->code))]);
                    }
                })
                ->exists();
            if ($dup) {
                return 'Data belum dapat dipulihkan karena kode/nama varietas sudah digunakan. Periksa data aktif terlebih dahulu.';
            }
        } elseif ($record instanceof User) {
            if (User::query()->whereRaw('LOWER(email) = ?', [mb_strtolower((string) $record->email)])->exists()) {
                return 'Data belum dapat dipulihkan karena alamat email pengguna sudah digunakan oleh akun aktif.';
            }
        }

        return null;
    }
}
