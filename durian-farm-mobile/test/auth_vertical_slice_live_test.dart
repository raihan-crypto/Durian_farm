import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:durian_farm_mobile/data/local/local_database.dart';
import 'package:durian_farm_mobile/data/repositories/auth_repository.dart';
import 'package:durian_farm_mobile/data/services/api_client.dart';
import 'package:durian_farm_mobile/data/services/session_storage.dart';

void main() {
  final liveUrl = Platform.environment['DURIAN_LIVE_API_URL'];
  final testEmail = Platform.environment['DURIAN_TEST_EMAIL'];
  final testPassword = Platform.environment['DURIAN_TEST_PASSWORD'];
  final shouldRunLive = liveUrl != null &&
      liveUrl.isNotEmpty &&
      testEmail != null &&
      testEmail.isNotEmpty &&
      testPassword != null &&
      testPassword.isNotEmpty;

  setUpAll(() {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  });

  test(
    'Live vertical slice: login -> secure storage -> /auth/me & /dashboard/summary -> logout -> revoked 401 -> invalid creds 401',
    () async {
      SharedPreferences.setMockInitialValues(<String, Object>{});
      final vault = InMemorySecureVault();
      final storage = SessionStorage(vault: vault);
      final apiClient = ApiClient();
      final localDb = LocalDatabase(databasePathOverride: inMemoryDatabasePath);
      final authRepo = AuthRepository(
        apiClient: apiClient,
        sessionStorage: storage,
        localDatabase: localDb,
      );

      // 1 & 2. Mobile reaches live backend and logs in with valid test account
      final session = await authRepo.login(
        baseUrl: liveUrl!,
        email: testEmail!,
        password: testPassword!,
      );
      expect(session.token, isNotEmpty);
      expect(session.userEmail, equals(testEmail));

      // 3. Token stored in secure vault and NOT in plaintext SharedPreferences
      final restored = await authRepo.restoreSession();
      expect(restored, isNotNull);
      expect(restored!.token, equals(session.token));
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('durian_auth_session'), isNull);

      // 4. Authenticated endpoints (/api/v1/auth/me & /api/v1/dashboard/summary) succeed
      final meRes = await apiClient.fetchMe(
        baseUrl: liveUrl,
        token: session.token,
      );
      expect(meRes['success'], isTrue);

      final dashRes = await apiClient.fetchDashboardSummary(
        baseUrl: liveUrl,
        token: session.token,
      );
      expect(dashRes['success'], isTrue);

      // 5. Logout revokes remote token and clears local secure vault
      await authRepo.logout();
      expect(await authRepo.restoreSession(), isNull);

      // Revoked token must now fail with 401 Unauthorized
      await expectLater(
        () => apiClient.fetchMe(baseUrl: liveUrl, token: session.token),
        throwsA(
          isA<ApiException>().having((e) => e.statusCode, 'statusCode', 401),
        ),
      );

      // 6. Error response handling: invalid credentials return 401 ApiException
      await expectLater(
        () => authRepo.login(
          baseUrl: liveUrl,
          email: testEmail,
          password: 'WrongPassword!999',
        ),
        throwsA(
          isA<ApiException>().having((e) => e.statusCode, 'statusCode', 401),
        ),
      );
    },
    skip: !shouldRunLive
        ? 'Set DURIAN_LIVE_API_URL, DURIAN_TEST_EMAIL, DURIAN_TEST_PASSWORD to run live integration.'
        : false,
  );
}
