import 'dart:convert';
import 'dart:io';

import 'package:durian_farm_mobile/data/local/database_factory_initializer.dart';
import 'package:durian_farm_mobile/data/local/local_database.dart';
import 'package:durian_farm_mobile/data/models/models.dart';
import 'package:durian_farm_mobile/data/repositories/auth_repository.dart';
import 'package:durian_farm_mobile/data/repositories/offline_sync_repository.dart';
import 'package:durian_farm_mobile/data/services/api_client.dart';
import 'package:durian_farm_mobile/data/services/session_storage.dart';
import 'package:durian_farm_mobile/ui/features/dashboard/dashboard_screen.dart';
import 'package:durian_farm_mobile/ui/features/dashboard/dashboard_view_model.dart';
import 'package:durian_farm_mobile/ui/features/trees/tree_list_screen.dart';
import 'package:flutter/services.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:path/path.dart' as p;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sqflite/sqflite.dart';

void main() {
  const connectivityMethodChannel =
      MethodChannel('dev.fluttercommunity.plus/connectivity');
  const connectivityEventChannel =
      MethodChannel('dev.fluttercommunity.plus/connectivity_status');

  setUpAll(() {
    TestWidgetsFlutterBinding.ensureInitialized();
  });

  setUp(() {
    SharedPreferences.setMockInitialValues({});
    FlutterSecureStorage.setMockInitialValues({});
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(connectivityMethodChannel, (call) async {
      if (call.method == 'check') {
        return <String>['wifi'];
      }
      return null;
    });
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(connectivityEventChannel, (call) async {
      return null;
    });
  });

  tearDown(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(connectivityMethodChannel, null);
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(connectivityEventChannel, null);
  });

  group('1 & 2. Database initialization, concurrency, and schema lifecycle', () {
    test(
      'initializes databaseFactory idempotently and serializes concurrent openDatabase calls',
      () async {
        resetDatabaseFactoryInitializerStateForTest();
        initializeDatabaseFactory();
        initializeDatabaseFactory();

        final tempDir = await Directory.systemTemp.createTemp('durian_conc_');
        final dbPath = p.join(tempDir.path, 'concurrent.db');
        var initCalls = 0;

        final localDb = LocalDatabase(
          databasePathOverride: dbPath,
          databaseInitializer: () {
            initCalls++;
            initializeDatabaseFactory();
          },
        );

        final results = await Future.wait([
          localDb.database,
          localDb.database,
          localDb.database,
          localDb.database,
        ]);

        expect(initCalls, 1);
        expect(identical(results[0], results[1]), isTrue);
        expect(identical(results[1], results[2]), isTrue);
        expect(identical(results[2], results[3]), isTrue);

        await localDb.close();
        await tempDir.delete(recursive: true);
      },
    );

    test(
      'migrates legacy v1 gardens and trees without losing user data and adds missing columns/indexes',
      () async {
        initializeDatabaseFactory();
        final tempDir = await Directory.systemTemp.createTemp('durian_mig_gt_');
        final dbPath = p.join(tempDir.path, 'v1_gardens_trees.db');

        final v1 = await openDatabase(
          dbPath,
          version: 1,
          onCreate: (db, _) async {
            await db.execute('''
              CREATE TABLE gardens (
                id TEXT PRIMARY KEY,
                block_id TEXT NOT NULL,
                name TEXT NOT NULL,
                area_hectares REAL
              )
            ''');
            await db.execute('''
              CREATE TABLE trees (
                id TEXT PRIMARY KEY,
                garden_id TEXT NOT NULL,
                variety_id TEXT,
                tree_code TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'active'
              )
            ''');
            await db.execute('''
              CREATE TABLE sync_queue (
                client_transaction_id TEXT PRIMARY KEY,
                entity_type TEXT NOT NULL,
                entity_id TEXT NOT NULL,
                payload_json TEXT NOT NULL,
                sync_status TEXT NOT NULL DEFAULT 'pending',
                error_message TEXT,
                created_at TEXT NOT NULL,
                synced_at TEXT
              )
            ''');
            await db.execute('''
              CREATE TABLE photo_queue (
                id TEXT PRIMARY KEY,
                activity_type TEXT NOT NULL,
                activity_id TEXT NOT NULL,
                local_file_path TEXT NOT NULL,
                caption TEXT,
                sync_status TEXT NOT NULL DEFAULT 'pending',
                error_message TEXT,
                created_at TEXT NOT NULL
              )
            ''');
          },
        );

        await v1.insert('gardens', {
          'id': 'g-legacy',
          'block_id': 'b-legacy',
          'name': 'Kebun Warisan v1',
          'area_hectares': 4.25,
        });
        await v1.insert('trees', {
          'id': 't-legacy',
          'garden_id': 'g-legacy',
          'tree_code': 'D24-001',
          'status': 'active',
        });
        await v1.close();

        final upgradedDb = LocalDatabase(databasePathOverride: dbPath);
        final repo = OfflineSyncRepository(
          localDatabase: upgradedDb,
          apiClient: ApiClient(),
          sessionStorage: SessionStorage(vault: InMemorySecureVault()),
        );

        final gardens = await repo.getGardens();
        final trees = await repo.getTrees();
        expect(gardens.length, 1);
        expect(gardens.first.name, 'Kebun Warisan v1');
        expect(gardens.first.areaHectares, 4.25);
        expect(gardens.first.treeCount, 1);
        expect(trees.length, 1);
        expect(trees.first.treeCode, 'D24-001');

        await upgradedDb.close();
        await tempDir.delete(recursive: true);
      },
    );

    test(
      'surfaces LocalDatabaseException cleanly as localReadError without claiming empty or synced',
      () async {
        final brokenDb = LocalDatabase(
          databasePathOverride: ':memory:',
          openDatabaseOverride: (_) async {
            throw Exception('Simulated disk I/O corruption');
          },
        );
        final repo = OfflineSyncRepository(
          localDatabase: brokenDb,
          apiClient: ApiClient(),
          sessionStorage: SessionStorage(vault: InMemorySecureVault()),
        );
        final vm = DashboardViewModel(syncRepository: repo);

        await vm.refreshLocalData();

        expect(vm.hasLocalReadError, isTrue);
        expect(vm.syncState, DashboardSyncState.localReadError);
        expect(vm.statusMessage, contains('Data lokal belum dapat dibuka'));

        vm.dispose();
      },
    );
  });

  group('3 & 4. API sync -> SQLite persistence -> offline read without duplicates or data loss', () {
    Map<String, Object?> buildBootstrapResponse() => {
          'success': true,
          'message': 'OK',
          'data': {
            'server_time': '2026-11-27T00:00:00Z',
            'villages': [
              {
                'id': 'vil-1',
                'name': 'Desa Cikidang',
                'district': 'Cikidang',
                'regency': 'Sukabumi',
                'province': 'Jawa Barat',
                'updated_at': '2026-11-27T00:00:00Z',
              },
            ],
            'blocks': [
              {
                'id': 'blk-1',
                'village_id': 'vil-1',
                'name': 'Blok A - Harapan',
                'area_hectares': '12.5000',
                'updated_at': '2026-11-27T00:00:00Z',
              },
            ],
            'gardens': [
              {
                'id': 'grd-1',
                'block_id': 'blk-1',
                'name': 'Kebun Durian Bukit Makmur',
                'area_hectares': '5.5000',
                'address': 'Jl. Perkebunan No. 1',
                'latitude': '-6.9123450',
                'longitude': '106.8234560',
                'description': 'Kebun utama lereng barat',
                'updated_at': '2026-11-27T00:00:00Z',
              },
              {
                'id': 'grd-2',
                'block_id': 'blk-1',
                'name': 'Kebun Durian Lembah Hijau',
                'area_hectares': '3.2500',
                'address': 'Jl. Perkebunan No. 2',
                'latitude': '-6.9150000',
                'longitude': '106.8290000',
                'description': 'Kebun produksi blok bawah',
                'updated_at': '2026-11-27T00:00:00Z',
              },
            ],
            'durian_varieties': [
              {'id': 'var-mk', 'code': 'MK', 'name': 'Musang King'},
              {'id': 'var-bwr', 'code': 'BWR', 'name': 'Bawor'},
            ],
            'product_categories': [],
            'agricultural_products': [],
            'trees': [
              {
                'id': 'tree-1',
                'garden_id': 'grd-1',
                'variety_id': 'var-mk',
                'tree_code': 'MK-001',
                'tree_name': 'Musang King 1',
                'planted_at': '2023-04-15',
                'status': 'active',
                'qr_token': 'tok-mk-001',
                'notes': 'Sehat',
                'updated_at': '2026-11-27T00:00:00Z',
              },
              {
                'id': 'tree-2',
                'garden_id': 'grd-2',
                'variety_id': 'var-bwr',
                'tree_code': 'BWR-001',
                'tree_name': 'Bawor 1',
                'planted_at': '2023-06-20T00:00:00.000000Z',
                'status': 'monitoring',
                'qr_token': null,
                'notes': 'Pemantauan pucuk',
                'updated_at': '2026-11-27T00:00:00Z',
              },
            ],
            'harvest_seasons': [],
            'harvest_sessions': [],
          },
        };

    test(
      'repeated bootstrap and delta syncs preserve all fields, prevent duplicates, and retain local data on sync failure',
      () async {
        initializeDatabaseFactory();
        final tempDir = await Directory.systemTemp.createTemp('durian_sync_');
        final dbPath = p.join(tempDir.path, 'offline_sync.db');
        final localDb = LocalDatabase(databasePathOverride: dbPath);
        final storage = SessionStorage(vault: InMemorySecureVault());
        await storage.saveBaseUrl('http://127.0.0.1:8000');
        await storage.saveSession(
          const AuthSession(
            token: 'tk-token',
            userId: 'user-tk-1',
            userName: 'Tenaga Kerja Satu',
            userEmail: 'tenagakerja@durianfarm.test',
            roles: ['tenaga_kerja'],
          ),
        );

        var shouldFailNetwork = false;
        final mockHttp = MockClient((request) async {
          if (shouldFailNetwork) {
            throw const SocketException('Connection refused');
          }
          if (request.url.path == '/api/v1/sync/bootstrap') {
            return http.Response(jsonEncode(buildBootstrapResponse()), 200);
          }
          if (request.url.path == '/api/v1/sync/pull') {
            return http.Response(
              jsonEncode({
                'success': true,
                'data': {
                  'server_time': '2026-11-27T01:00:00Z',
                  'snapshot_time': '2026-11-27T01:00:00Z',
                  'has_more': false,
                  'changes': {
                    'gardens': [
                      {
                        'id': 'grd-1',
                        'block_id': 'blk-1',
                        'name': 'Kebun Durian Bukit Makmur',
                        'area_hectares': '5.7500',
                        'address': 'Jl. Perkebunan No. 1',
                        'latitude': '-6.9123450',
                        'longitude': '106.8234560',
                        'description': 'Kebun utama diperluas',
                        'updated_at': '2026-11-27T01:00:00Z',
                      },
                    ],
                    'trees': [
                      {
                        'id': 'tree-1',
                        'garden_id': 'grd-1',
                        'variety_id': 'var-mk',
                        'tree_code': 'MK-001',
                        'tree_name': 'Musang King 1 Updated',
                        'planted_at': '2023-04-15T00:00:00.000000Z',
                        'status': 'active',
                        'qr_token': 'tok-mk-001',
                        'notes': 'Sehat dan rimbun',
                        'updated_at': '2026-11-27T01:00:00Z',
                      },
                    ],
                  },
                },
              }),
              200,
            );
          }
          return http.Response(
            jsonEncode({
              'success': true,
              'data': {'results': []},
            }),
            200,
          );
        });

        final repo = OfflineSyncRepository(
          localDatabase: localDb,
          apiClient: ApiClient(httpClient: mockHttp),
          sessionStorage: storage,
        );

        // Before first sync: notSynced
        final vm = DashboardViewModel(syncRepository: repo);
        await vm.refreshLocalData();
        expect(vm.syncState, DashboardSyncState.notSynced);
        expect(vm.gardens, isEmpty);

        // Run bootstrap twice + delta pull twice -> zero duplicates!
        await repo.bootstrapFromServer();
        await repo.bootstrapFromServer();
        await repo.pullDeltaFromServer();
        await repo.pullDeltaFromServer();

        final gardens = await repo.getGardens();
        final trees = await repo.getTrees();
        expect(gardens.length, 2);
        expect(trees.length, 2);

        final bukit = gardens.firstWhere((g) => g.id == 'grd-1');
        expect(bukit.areaHectares, 5.75);
        expect(bukit.address, 'Jl. Perkebunan No. 1');
        expect(bukit.latitude, closeTo(-6.912345, 0.000001));
        expect(bukit.longitude, closeTo(106.823456, 0.000001));
        expect(bukit.description, 'Kebun utama diperluas');
        expect(bukit.blockName, 'Blok A - Harapan');
        expect(bukit.villageName, 'Desa Cikidang');
        expect(bukit.treeCount, 1);

        final mk1 = trees.firstWhere((t) => t.id == 'tree-1');
        expect(mk1.treeName, 'Musang King 1 Updated');
        expect(mk1.plantedAt, '2023-04-15');
        expect(mk1.notes, 'Sehat dan rimbun');
        expect(mk1.varietyName, 'Musang King');
        expect(mk1.gardenName, 'Kebun Durian Bukit Makmur');

        // Simulate offline cold start by reopening SQLite file while network is down
        await localDb.close();
        shouldFailNetwork = true;

        final reopenedDb = LocalDatabase(databasePathOverride: dbPath);
        final offlineRepo = OfflineSyncRepository(
          localDatabase: reopenedDb,
          apiClient: ApiClient(httpClient: mockHttp),
          sessionStorage: storage,
        );
        final offlineVm = DashboardViewModel(syncRepository: offlineRepo);
        await offlineVm.initialize();

        expect(offlineVm.syncState, DashboardSyncState.synced);
        expect(offlineVm.gardens.length, 2);
        expect(offlineVm.trees.length, 2);

        // Attempt sync while offline -> fails honestly WITHOUT deleting local data
        await offlineVm.syncNow();
        expect(offlineVm.syncState, DashboardSyncState.failed);
        expect(offlineVm.hasStaleLocalData, isTrue);
        expect(offlineVm.gardens.length, 2);
        expect(offlineVm.trees.length, 2);

        vm.dispose();
        offlineVm.dispose();
        await reopenedDb.close();
        await tempDir.delete(recursive: true);
      },
    );
  });

  group('5. Role/permission errors, account scope isolation, and UI states', () {
    test(
      'isolates master garden/tree cache across different accounts while preserving sync_queue, and handles 403/empty scope',
      () async {
        initializeDatabaseFactory();
        final localDb = LocalDatabase(databasePathOverride: inMemoryDatabasePath);
        final storage = SessionStorage(vault: InMemorySecureVault());

        final mockHttp = MockClient((request) async {
          if (request.url.path == '/api/v1/auth/login') {
            final body = jsonDecode(request.body) as Map<String, Object?>;
            final email = body['email'] as String;
            if (email == 'petani@durianfarm.test') {
              return http.Response(
                jsonEncode({
                  'success': true,
                  'data': {
                    'token': 'token-petani',
                    'user': {
                      'id': 'user-petani-2',
                      'name': 'Petani Tanpa Sync',
                      'email': email,
                    },
                    'roles': ['petani'],
                  },
                }),
                200,
              );
            }
            return http.Response(
              jsonEncode({
                'success': true,
                'data': {
                  'token': 'token-tk',
                  'user': {
                    'id': 'user-tk-1',
                    'name': 'Tenaga Kerja A',
                    'email': email,
                  },
                  'roles': ['tenaga_kerja'],
                },
              }),
              200,
            );
          }

          final auth = request.headers['authorization'] ?? '';
          if (request.url.path == '/api/v1/sync/bootstrap') {
            if (auth.contains('token-petani')) {
              return http.Response(
                jsonEncode({
                  'success': false,
                  'message': 'Forbidden: missing sync.access permission.',
                }),
                403,
              );
            }
            return http.Response(
              jsonEncode({
                'success': true,
                'data': {
                  'server_time': '2026-11-27T01:00:00Z',
                  'villages': [
                    {'id': 'v-1', 'name': 'Desa A'},
                  ],
                  'blocks': [
                    {'id': 'b-1', 'village_id': 'v-1', 'name': 'Blok A'},
                  ],
                  'gardens': [
                    {'id': 'g-tk', 'block_id': 'b-1', 'name': 'Kebun Tenaga Kerja A'},
                  ],
                  'durian_varieties': [],
                  'product_categories': [],
                  'agricultural_products': [],
                  'trees': [
                    {
                      'id': 't-tk',
                      'garden_id': 'g-tk',
                      'tree_code': 'TK-001',
                      'status': 'active',
                    },
                  ],
                  'harvest_seasons': [],
                  'harvest_sessions': [],
                },
              }),
              200,
            );
          }
          return http.Response(jsonEncode({'success': true, 'data': {'results': []}}), 200);
        });

        final apiClient = ApiClient(httpClient: mockHttp);
        final authRepo = AuthRepository(
          apiClient: apiClient,
          sessionStorage: storage,
          localDatabase: localDb,
        );
        final syncRepo = OfflineSyncRepository(
          localDatabase: localDb,
          apiClient: apiClient,
          sessionStorage: storage,
        );

        // 1. Tenaga Kerja A logs in, syncs 1 garden + 1 tree, and records an offline activity
        await authRepo.login(
          baseUrl: 'http://127.0.0.1:8000',
          email: 'tk@durianfarm.test',
          password: 'secret',
        );
        await syncRepo.bootstrapFromServer();
        await syncRepo.enqueueActivity(
          entityType: 'tree_measurement',
          payload: {'tree_id': 't-tk', 'height_m': 3.5},
        );
        expect((await syncRepo.getGardens()).length, 1);
        expect((await syncRepo.getTrees()).length, 1);

        // 2. Tenaga Kerja A logs out, then Petani B logs in (gets 403 on bootstrap)
        await authRepo.logout();
        await authRepo.login(
          baseUrl: 'http://127.0.0.1:8000',
          email: 'petani@durianfarm.test',
          password: 'secret',
        );

        // Petani B must NOT see Tenaga Kerja A's cached gardens/trees
        expect(await syncRepo.getGardens(), isEmpty);
        expect(await syncRepo.getTrees(), isEmpty);

        // Tenaga Kerja A's unsynced queue record remains safely preserved in SQLite
        final allQueued = await syncRepo.getSyncQueue(includeAllUsers: true);
        expect(allQueued.length, 1);
        expect(allQueued.first.ownerUserId, 'user-tk-1');

        // DashboardViewModel surfaces 403 permissionDenied explicitly
        final vm = DashboardViewModel(syncRepository: syncRepo);
        await vm.initialize();
        await vm.syncNow();
        expect(vm.permissionDenied, isTrue);
        expect(vm.syncState, DashboardSyncState.permissionDenied);
        expect(vm.gardens, isEmpty);

        vm.dispose();
        await localDb.close();
      },
    );

    testWidgets(
      'DashboardScreen & TreeListScreen display local gardens/trees offline and render clear localReadError when DB fails',
      (WidgetTester tester) async {
        Future<void> pumpFfiAsync() async {
          for (var i = 0; i < 6; i++) {
            await tester.runAsync(
              () => Future<void>.delayed(const Duration(milliseconds: 50)),
            );
            await tester.pump();
          }
          await tester.pumpAndSettle();
        }

        initializeDatabaseFactory();
        final localDb = LocalDatabase(databasePathOverride: inMemoryDatabasePath);
        final storage = SessionStorage(vault: InMemorySecureVault());
        const session = AuthSession(
          token: 'tk-token',
          userId: 'user-tk-1',
          userName: 'Tenaga Kerja Uji',
          userEmail: 'tenagakerja@durianfarm.test',
          roles: ['tenaga_kerja'],
        );
        await tester.runAsync(() async {
          await storage.saveSession(session);
          await storage.saveLastSyncAt('2026-11-27T00:00:00Z');
          await storage.saveCacheOwnerUserId(session.userId);
        });

        final apiClient = ApiClient(
          httpClient: MockClient((_) async => throw const SocketException('Offline')),
        );
        final authRepo = AuthRepository(
          apiClient: apiClient,
          sessionStorage: storage,
          localDatabase: localDb,
        );
        final syncRepo = OfflineSyncRepository(
          localDatabase: localDb,
          apiClient: apiClient,
          sessionStorage: storage,
        );

        await tester.runAsync(() async {
          await syncRepo.persistBootstrapSnapshot({
            'villages': [
              {'id': 'v-1', 'name': 'Desa Cikidang'},
            ],
            'blocks': [
              {'id': 'b-1', 'village_id': 'v-1', 'name': 'Blok A'},
            ],
            'gardens': [
              {
                'id': 'g-1',
                'block_id': 'b-1',
                'name': 'Kebun Offline Makmur',
                'area_hectares': '4.0000',
              },
            ],
            'durian_varieties': [
              {'id': 'var-1', 'code': 'MK', 'name': 'Musang King'},
            ],
            'product_categories': [],
            'agricultural_products': [],
            'trees': [
              {
                'id': 't-1',
                'garden_id': 'g-1',
                'variety_id': 'var-1',
                'tree_code': 'MK-101',
                'tree_name': 'Pohon Offline 1',
                'status': 'active',
              },
            ],
            'harvest_seasons': [],
            'harvest_sessions': [],
          });
        });

        await tester.pumpWidget(
          MaterialApp(
            home: DashboardScreen(
              session: session,
              authRepository: authRepo,
              syncRepository: syncRepo,
              onLogout: () {},
            ),
          ),
        );
        await pumpFfiAsync();

        expect(find.text('Kebun Offline Makmur'), findsOneWidget);
        expect(find.textContaining('1 pohon'), findsOneWidget);

        // Switch to Pohon tab -> shows local tree offline
        await tester.tap(find.text('Pohon'));
        await pumpFfiAsync();
        expect(find.text('MK-101 — Pohon Offline 1'), findsOneWidget);

        await tester.runAsync(() => localDb.close());

        // Now verify TreeListScreen read failure renders explicit error card (never fake empty)
        final failingRepo = OfflineSyncRepository(
          localDatabase: LocalDatabase(
            databasePathOverride: ':memory:',
            openDatabaseOverride: (_) async => throw Exception('DB Read Fail'),
          ),
          apiClient: apiClient,
          sessionStorage: storage,
        );

        await tester.pumpWidget(
          MaterialApp(
            home: Scaffold(
              body: TreeListScreen(
                syncRepository: failingRepo,
                onActivityRecorded: () {},
              ),
            ),
          ),
        );
        await pumpFfiAsync();

        expect(find.text('Gagal membaca data pohon lokal'), findsOneWidget);
        expect(find.text('Belum ada data pohon tersimpan lokal.'), findsNothing);
      },
    );
  });
}
