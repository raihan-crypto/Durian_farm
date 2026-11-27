import 'dart:async';
import 'dart:io';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/foundation.dart';

import '../../../data/local/database_factory_initializer.dart';
import '../../../data/models/models.dart';
import '../../../data/repositories/offline_sync_repository.dart';
import '../../../data/services/api_client.dart';

/// Explicit sync and local storage states required by OFFLINE_SYNC_CONTRACT §5
/// and PRD_SISTEM_DURIAN_FARM §4.7.
enum DashboardSyncState {
  notSynced,
  syncing,
  synced,
  failed,
  conflict,
  permissionDenied,
  emptyScope,
  localReadError,
  sessionExpired,
}

class DashboardViewModel extends ChangeNotifier {
  DashboardViewModel({
    required this.syncRepository,
    Connectivity? connectivity,
  }) : _connectivity = connectivity ?? Connectivity();

  final OfflineSyncRepository syncRepository;
  final Connectivity _connectivity;
  StreamSubscription<List<ConnectivityResult>>? _connectivitySub;

  bool _isLoading = false;
  bool get isLoading => _isLoading;

  bool _hasLoadedOnce = false;
  bool get isInitialLoading => _isLoading && !_hasLoadedOnce;

  bool _isSyncing = false;
  bool get isSyncing => _isSyncing;

  bool _isOnline = true;
  bool get isOnline => _isOnline;

  DashboardSyncState _syncState = DashboardSyncState.notSynced;
  DashboardSyncState get syncState => _syncState;

  String? _statusMessage;
  String? get statusMessage => _statusMessage;

  bool get sessionExpired => _syncState == DashboardSyncState.sessionExpired;
  bool get permissionDenied =>
      _syncState == DashboardSyncState.permissionDenied;
  bool get hasLocalReadError =>
      _syncState == DashboardSyncState.localReadError;

  bool _hasStaleLocalData = false;
  bool get hasStaleLocalData => _hasStaleLocalData;

  String? _lastSyncAt;
  String? get lastSyncAt => _lastSyncAt;

  List<LocalGarden> _gardens = const [];
  List<LocalGarden> get gardens => _gardens;

  List<LocalTree> _trees = const [];
  List<LocalTree> get trees => _trees;

  List<SyncQueueItem> _queue = const [];
  List<SyncQueueItem> get queue => _queue;

  List<PendingPhotoItem> _photoQueue = const [];
  List<PendingPhotoItem> get photoQueue => _photoQueue;

  int get pendingCount => _queue
      .where((q) =>
          q.status == LocalSyncStatus.pending ||
          q.status == LocalSyncStatus.failed)
      .length;

  int get conflictCount =>
      _queue.where((q) => q.status == LocalSyncStatus.conflict).length;

  Future<void> initialize({String? initialError}) async {
    _connectivitySub?.cancel();
    _connectivitySub = _connectivity.onConnectivityChanged.listen((results) {
      _isOnline = results.any((r) => r != ConnectivityResult.none);
      notifyListeners();
    });

    try {
      final initial = await _connectivity.checkConnectivity();
      _isOnline = initial.any((r) => r != ConnectivityResult.none);
    } catch (e) {
      debugPrint('Connectivity check fallback to online: $e');
      _isOnline = true;
    }

    if (initialError != null && initialError.isNotEmpty) {
      _applyInitialError(initialError);
    }

    await refreshLocalData(preserveExternalError: initialError != null);
  }

  void _applyInitialError(String message) {
    _statusMessage = message;
    final lower = message.toLowerCase();
    if (lower.contains('403') || lower.contains('izin ditolak')) {
      _syncState = DashboardSyncState.permissionDenied;
    } else if (lower.contains('401') || lower.contains('sesi')) {
      _syncState = DashboardSyncState.sessionExpired;
    } else if (lower.contains('penyimpanan lokal') ||
        lower.contains('data lokal')) {
      _syncState = DashboardSyncState.localReadError;
    } else {
      _syncState = DashboardSyncState.failed;
    }
  }

  Future<void> refreshLocalData({bool preserveExternalError = false}) async {
    _isLoading = true;
    notifyListeners();
    try {
      final loadedGardens = await syncRepository.getGardens();
      final loadedTrees = await syncRepository.getTrees();
      final loadedQueue = await syncRepository.getSyncQueue();
      final loadedPhotoQueue = await syncRepository.getPhotoQueue();
      final loadedLastSyncAt = await syncRepository.getLastSyncAt();

      _gardens = loadedGardens;
      _trees = loadedTrees;
      _queue = loadedQueue;
      _photoQueue = loadedPhotoQueue;
      _lastSyncAt = loadedLastSyncAt;
      _hasStaleLocalData = false;
      _hasLoadedOnce = true;

      if (!preserveExternalError &&
          _syncState != DashboardSyncState.permissionDenied &&
          _syncState != DashboardSyncState.sessionExpired) {
        if (conflictCount > 0) {
          _syncState = DashboardSyncState.conflict;
        } else if (_lastSyncAt == null &&
            _gardens.isEmpty &&
            _trees.isEmpty) {
          _syncState = DashboardSyncState.notSynced;
        } else if (_gardens.isEmpty && _trees.isEmpty) {
          _syncState = DashboardSyncState.emptyScope;
        } else if (_syncState == DashboardSyncState.localReadError ||
            _syncState == DashboardSyncState.notSynced) {
          _syncState = DashboardSyncState.synced;
        }
      }
    } on LocalDatabaseException catch (e) {
      debugPrint('refreshLocalData LocalDatabaseException: ${e.technicalDetail ?? e.userMessage}');
      _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
      _syncState = DashboardSyncState.localReadError;
      _statusMessage = e.userMessage;
      _hasLoadedOnce = true;
    } catch (e) {
      debugPrint('refreshLocalData error: $e');
      _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
      _syncState = DashboardSyncState.localReadError;
      _statusMessage =
          'Data lokal belum dapat dibaca. Coba muat ulang atau periksa penyimpanan lokal perangkat.';
      _hasLoadedOnce = true;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> syncNow() async {
    if (_isSyncing) return;
    _isSyncing = true;
    _syncState = DashboardSyncState.syncing;
    _statusMessage = null;
    notifyListeners();

    try {
      final result = await syncRepository.syncPending();
      final pulledCount = await syncRepository.pullDeltaFromServer();
      await refreshLocalData();

      if (hasLocalReadError) {
        return;
      }

      final pullNote = pulledCount < 0
          ? 'data awal dimuat'
          : '$pulledCount perubahan ditarik';

      if (result.conflictCount > 0) {
        _syncState = DashboardSyncState.conflict;
        _statusMessage =
            'Sinkronisasi selesai dengan ${result.conflictCount} konflik: '
            '${result.syncedCount} terkirim, ${result.photosUploaded} foto, '
            '$pullNote, ${result.failedCount} gagal.';
      } else if (result.failedCount > 0) {
        _syncState = DashboardSyncState.failed;
        _statusMessage =
            'Sinkronisasi selesai dengan ${result.failedCount} gagal: '
            '${result.syncedCount} terkirim, ${result.photosUploaded} foto, $pullNote.';
      } else if (_gardens.isEmpty && _trees.isEmpty) {
        _syncState = DashboardSyncState.emptyScope;
        _statusMessage =
            'Sinkronisasi berhasil ($pullNote), namun belum ada kebun atau pohon dalam cakupan akun Anda.';
      } else {
        _syncState = DashboardSyncState.synced;
        _statusMessage =
            'Sinkronisasi selesai: ${result.syncedCount} terkirim, '
            '${result.photosUploaded} foto, $pullNote.';
      }
    } on ApiException catch (e) {
      debugPrint('syncNow ApiException (${e.statusCode}): ${e.message}');
      if (e.statusCode == 401) {
        _syncState = DashboardSyncState.sessionExpired;
        _statusMessage =
            'Sesi login berakhir (401). Silakan login kembali untuk melanjutkan sinkronisasi; data offline Anda tetap aman.';
        await refreshLocalData(preserveExternalError: true);
      } else if (e.statusCode == 403) {
        _syncState = DashboardSyncState.permissionDenied;
        _statusMessage =
            'Izin ditolak (403): Akun Anda tidak memiliki izin sinkronisasi. Hubungi admin untuk memeriksa role dan izin akun.';
      } else {
        _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
        _syncState = DashboardSyncState.failed;
        _statusMessage =
            'Gagal sinkronisasi (${e.statusCode}): ${e.message}. Data lokal tetap dipertahankan.';
      }
    } on LocalDatabaseException catch (e) {
      debugPrint('syncNow LocalDatabaseException: ${e.technicalDetail ?? e.userMessage}');
      _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
      _syncState = DashboardSyncState.localReadError;
      _statusMessage = e.userMessage;
    } on SocketException catch (e) {
      debugPrint('syncNow SocketException: $e');
      _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
      _syncState = DashboardSyncState.failed;
      _statusMessage =
          'Tidak dapat terhubung ke server. Data lokal Anda tetap aman dan dapat diakses offline.';
    } on FormatException catch (e) {
      debugPrint('syncNow FormatException: $e');
      _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
      _syncState = DashboardSyncState.failed;
      _statusMessage =
          'Format respons server tidak sesuai (${e.message}). Data lokal sebelumnya tetap dipertahankan.';
    } catch (e) {
      debugPrint('syncNow error: $e');
      _hasStaleLocalData = _gardens.isNotEmpty || _trees.isNotEmpty;
      _syncState = DashboardSyncState.failed;
      _statusMessage =
          'Gagal sinkronisasi. Data lokal Anda tetap aman; silakan coba lagi.';
    } finally {
      _isSyncing = false;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    _connectivitySub?.cancel();
    super.dispose();
  }
}
