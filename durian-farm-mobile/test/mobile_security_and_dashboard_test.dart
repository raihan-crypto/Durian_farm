import 'dart:convert';
import 'dart:io';
import 'package:durian_farm_mobile/data/local/local_database.dart';
import 'package:durian_farm_mobile/data/models/models.dart';
import 'package:durian_farm_mobile/data/repositories/offline_sync_repository.dart';
import 'package:durian_farm_mobile/data/services/api_client.dart';
import 'package:durian_farm_mobile/data/services/session_storage.dart';
import 'package:durian_farm_mobile/ui/features/dashboard/dashboard_view_model.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  setUpAll(() {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  });

  setUp(() {
    SharedPreferences.setMockInitialValues({});
    FlutterSecureStorage.setMockInitialValues({});
  });

  group('Android & iOS platform security configuration', () {
    test('AndroidManifest disables backup and cleartext traffic and binds networkSecurityConfig', () {
      final manifest = File('android/app/src/main/AndroidManifest.xml').readAsStringSync();
      expect(manifest, contains('android:allowBackup="false"'));
      expect(manifest, contains('android:fullBackupContent="false"'));
      expect(manifest, contains('android:usesCleartextTraffic="false"'));
      expect(manifest, contains('android:networkSecurityConfig="@xml/network_security_config"'));
      expect(manifest, isNot(contains('android:usesCleartextTraffic="true"')));
    });

    test('Main network_security_config disallows cleartext while debug override allows only local loopback', () {
      final mainConfig = File('android/app/src/main/res/xml/network_security_config.xml').readAsStringSync();
      expect(mainConfig, contains('cleartextTrafficPermitted="false"'));
      expect(mainConfig, isNot(contains('cleartextTrafficPermitted="true"')));

      final debugConfig = File('android/app/src/debug/res/xml/network_security_config.xml').readAsStringSync();
      expect(debugConfig, contains('cleartextTrafficPermitted="false"'));
      expect(debugConfig, contains('<domain includeSubdomains="false">10.0.2.2</domain>'));
      expect(debugConfig, contains('<domain includeSubdomains="false">localhost</domain>'));
    });

    test('Android Gradle release signing uses external key.properties/env and never defaults release to debug keys', () {
      final gradle = File('android/app/build.gradle.kts').readAsStringSync();
      expect(gradle, contains('rootProject.file("key.properties")'));
      expect(gradle, contains('ANDROID_KEYSTORE_PATH'));
      expect(gradle, contains('ANDROID_KEYSTORE_PASSWORD'));
      expect(gradle, contains('ANDROID_KEY_ALIAS'));
      expect(gradle, contains('ANDROID_KEY_PASSWORD'));
      expect(gradle, contains('signingConfigs.getByName("release")'));
      expect(gradle, contains('signingConfig = null'));

      final example = File('android/key.properties.example').readAsStringSync();
      expect(example, contains('storePassword=REPLACE_WITH_KEYSTORE_PASSWORD'));
      expect(example, contains('storeFile='));

      final gitignore = File('.gitignore').readAsStringSync();
      expect(gitignore, contains('key.properties'));
      expect(gitignore, contains('*.jks'));
      expect(gitignore, contains('*.keystore'));
    });

    test('iOS Info.plist declares required privacy usage descriptions for camera and photo library', () {
      final plist = File('ios/Runner/Info.plist').readAsStringSync();
      expect(plist, contains('<key>NSCameraUsageDescription</key>'));
      expect(plist, contains('<key>NSPhotoLibraryUsageDescription</key>'));
      expect(plist, isNot(contains('<key>NSAllowsArbitraryLoads</key>')));
    });
  });

  group('Dashboard & OfflineSync 401 Unauthorized handling', () {
    test('syncPending releases leased queue item back to pending and rethrows 401 without marking failed', () async {
      final localDb = LocalDatabase(databasePathOverride: inMemoryDatabasePath);
      final storage = SessionStorage(vault: InMemorySecureVault());
      await storage.saveBaseUrl('https://api.durianfarm.test');
      await storage.saveSession(const AuthSession(
        token: 'expired-token',
        userId: 'user-1',
        userName: 'Petani',
        userEmail: 'petani@durian.test',
        roles: ['petani'],
      ));

      var photoUploadAttempted = false;
      final mockHttp = MockClient((request) async {
        if (request.url.path.contains('/api/v1/activity-photos')) {
          photoUploadAttempted = true;
        }
        return http.Response(
          jsonEncode({'success': false, 'message': 'Unauthenticated.'}),
          401,
        );
      });

      final repo = OfflineSyncRepository(
        localDatabase: localDb,
        apiClient: ApiClient(httpClient: mockHttp),
        sessionStorage: storage,
      );

      final item = await repo.enqueueActivity(
        entityType: 'tree_measurement',
        payload: {'tree_id': 'tree-1', 'height_m': 3.2},
        photoFilePaths: ['/tmp/nonexistent_should_not_run.jpg'],
      );

      await expectLater(
        () => repo.syncPending(),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 401)),
      );

      expect(photoUploadAttempted, isFalse);

      final queue = await repo.getSyncQueue();
      expect(queue.length, 1);
      expect(queue.first.clientTransactionId, item.clientTransactionId);
      expect(queue.first.status, LocalSyncStatus.pending);
      expect(queue.first.syncLeaseId, isNull);
      expect(queue.first.errorMessage, isNull);

      await localDb.close();
    });

    test('DashboardViewModel sets sessionExpired on 401 and preserves local offline queue', () async {
      final localDb = LocalDatabase(databasePathOverride: inMemoryDatabasePath);
      final storage = SessionStorage(vault: InMemorySecureVault());
      await storage.saveBaseUrl('https://api.durianfarm.test');
      await storage.saveSession(const AuthSession(
        token: 'expired-token',
        userId: 'user-1',
        userName: 'Petani',
        userEmail: 'petani@durian.test',
        roles: ['petani'],
      ));

      final mockHttp = MockClient((request) async {
        return http.Response(
          jsonEncode({'success': false, 'message': 'Unauthenticated.'}),
          401,
        );
      });

      final repo = OfflineSyncRepository(
        localDatabase: localDb,
        apiClient: ApiClient(httpClient: mockHttp),
        sessionStorage: storage,
      );

      await repo.enqueueActivity(
        entityType: 'tree_measurement',
        payload: {'tree_id': 'tree-1', 'height_m': 4.0},
      );

      final vm = DashboardViewModel(syncRepository: repo);
      await vm.refreshLocalData();
      expect(vm.pendingCount, 1);
      expect(vm.sessionExpired, isFalse);

      await vm.syncNow();

      expect(vm.sessionExpired, isTrue);
      expect(vm.statusMessage, contains('401'));
      expect(vm.pendingCount, 1);

      vm.dispose();
      await localDb.close();
    });
  });
}
