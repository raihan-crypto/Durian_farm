import 'package:flutter/foundation.dart';
import 'package:sqflite/sqflite.dart' as sqflite;
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

import 'host_os_stub.dart' if (dart.library.io) 'host_os_io.dart';

/// Exception thrown when local SQLite storage cannot be initialized, opened, or read.
class LocalDatabaseException implements Exception {
  const LocalDatabaseException(this.userMessage, {this.technicalDetail});

  final String userMessage;
  final Object? technicalDetail;

  @override
  String toString() => userMessage;
}

bool _isDatabaseFactoryInitialized = false;

/// Initializes the platform-appropriate SQLite database factory idempotently
/// before any repository or database is opened (MOBILE_SQLITE_SCHEMA.md §1).
///
/// - Android / iOS: binds native `sqflite` MethodChannel plugin.
/// - Linux / macOS / Windows: initializes `sqflite_common_ffi` once.
/// - Web (`Chrome`): fails explicitly with an actionable target-device message
///   so `openDatabase` never throws `Bad state: databaseFactory not initialized`.
void initializeDatabaseFactory() {
  if (kIsWeb) {
    throw const LocalDatabaseException(
      'Penyimpanan lokal SQLite tidak didukung di browser Web (Chrome). '
      'Jalankan aplikasi pada Emulator Android (mis. Pixel 10 / Medium Phone), '
      'HP Android/iOS, atau Desktop native.',
    );
  }

  switch (detectHostOsKind()) {
    case HostOsKind.android:
    case HostOsKind.ios:
      if (!_isDatabaseFactoryInitialized ||
          sqflite.databaseFactoryOrNull == null) {
        sqflite.databaseFactoryOrNull ??= sqflite.databaseFactorySqflitePlugin;
        _isDatabaseFactoryInitialized = true;
      }
      if (sqflite.databaseFactoryOrNull == null) {
        throw const LocalDatabaseException(
          'Driver penyimpanan lokal native belum terdaftar pada perangkat ini.',
        );
      }
      return;

    case HostOsKind.desktop:
      if (!_isDatabaseFactoryInitialized ||
          sqflite.databaseFactoryOrNull == null ||
          sqflite.databaseFactoryOrNull != databaseFactoryFfi) {
        if (sqflite.databaseFactoryOrNull != databaseFactoryFfi) {
          sqfliteFfiInit();
          sqflite.databaseFactory = databaseFactoryFfi;
        }
        _isDatabaseFactoryInitialized = true;
      }
      return;

    case HostOsKind.web:
    case HostOsKind.unsupported:
      throw LocalDatabaseException(
        'Penyimpanan lokal belum didukung di platform ${detectHostOsName()}.',
      );
  }
}

@visibleForTesting
void resetDatabaseFactoryInitializerStateForTest() {
  _isDatabaseFactoryInitialized = false;
}
