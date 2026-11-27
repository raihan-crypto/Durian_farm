import 'package:material_ui/material_ui.dart';
import '../../../data/models/models.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/repositories/offline_sync_repository.dart';
import '../qr/qr_scanner_screen.dart';
import '../sync/sync_queue_screen.dart';
import '../trees/tree_list_screen.dart';
import 'dashboard_view_model.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({
    super.key,
    required this.session,
    required this.authRepository,
    required this.syncRepository,
    required this.onLogout,
    this.initialSyncError,
  });

  final AuthSession session;
  final AuthRepository authRepository;
  final OfflineSyncRepository syncRepository;
  final VoidCallback onLogout;
  final String? initialSyncError;

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  late final DashboardViewModel _viewModel;
  int _selectedIndex = 0;
  String? _selectedGardenFilterId;

  @override
  void initState() {
    super.initState();
    _viewModel = DashboardViewModel(syncRepository: widget.syncRepository);
    _viewModel.initialize(initialError: widget.initialSyncError);
  }

  @override
  void dispose() {
    _viewModel.dispose();
    super.dispose();
  }

  Future<void> _handleLogout(BuildContext context) async {
    final pendingActivities = _viewModel.pendingCount;
    final pendingPhotos = _viewModel.photoQueue
        .where((p) =>
            p.status == LocalSyncStatus.pending ||
            p.status == LocalSyncStatus.failed)
        .length;
    final totalPending = pendingActivities + pendingPhotos;

    final shouldLogout = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (dialogCtx) => AlertDialog(
        icon: Icon(
          totalPending > 0
              ? Icons.warning_amber_rounded
              : Icons.help_outline_rounded,
          size: 40,
          color: totalPending > 0 ? Colors.orange.shade800 : Colors.blue.shade700,
        ),
        title: Text(
          totalPending > 0
              ? 'Peringatan: Data Belum Disinkronkan'
              : 'Konfirmasi Keluar',
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (totalPending > 0) ...[
              Text(
                'Terdapat $pendingActivities aktivitas dan $pendingPhotos foto yang belum tersinkronisasi ke server.',
                style: const TextStyle(fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 10),
              const Text(
                'Data Anda akan tetap tersimpan aman di perangkat ini dan tidak akan dihapus. Anda dapat melanjutkan sinkronisasi saat login kembali.',
                style: TextStyle(fontSize: 13, color: Colors.black87),
              ),
              const SizedBox(height: 10),
              const Text(
                'Apakah Anda tetap ingin keluar dari akun sekarang?',
                style: TextStyle(fontSize: 13),
              ),
            ] else ...[
              const Text(
                'Apakah Anda yakin ingin keluar dari akun Anda?',
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogCtx).pop(false),
            child: const Text('Batal'),
          ),
          FilledButton(
            style: totalPending > 0
                ? FilledButton.styleFrom(
                    backgroundColor: Colors.orange.shade900,
                    foregroundColor: Colors.white,
                  )
                : null,
            onPressed: () => Navigator.of(dialogCtx).pop(true),
            child: Text(totalPending > 0 ? 'Tetap Keluar' : 'Keluar'),
          ),
        ],
      ),
    );

    if (shouldLogout == true && mounted) {
      await widget.authRepository.logout();
      widget.onLogout();
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _viewModel,
      builder: (context, _) {
        final pages = [
          _buildHomeTab(context),
          TreeListScreen(
            key: ValueKey('trees-${_selectedGardenFilterId ?? "all"}-${_viewModel.lastSyncAt ?? "none"}'),
            syncRepository: widget.syncRepository,
            onActivityRecorded: _viewModel.refreshLocalData,
            initialGardenId: _selectedGardenFilterId,
          ),
          QrScannerScreen(
            syncRepository: widget.syncRepository,
            onActivityRecorded: _viewModel.refreshLocalData,
          ),
          SyncQueueScreen(
            viewModel: _viewModel,
          ),
        ];

        return Scaffold(
          appBar: AppBar(
            title: const Text('Durian Farm Mobile'),
            actions: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: Chip(
                  visualDensity: VisualDensity.compact,
                  backgroundColor: _viewModel.isOnline
                      ? Colors.green.shade100
                      : Colors.orange.shade100,
                  label: Text(
                    _viewModel.isOnline ? 'Online' : 'Offline',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: _viewModel.isOnline
                          ? Colors.green.shade900
                          : Colors.orange.shade900,
                    ),
                  ),
                ),
              ),
              IconButton(
                tooltip: 'Keluar',
                onPressed: () => _handleLogout(context),
                icon: const Icon(Icons.logout),
              ),
            ],
          ),
          body: pages[_selectedIndex],
          bottomNavigationBar: NavigationBar(
            selectedIndex: _selectedIndex,
            onDestinationSelected: (idx) => setState(() {
              if (idx != 1) {
                _selectedGardenFilterId = null;
              }
              _selectedIndex = idx;
            }),
            destinations: [
              const NavigationDestination(
                icon: Icon(Icons.dashboard_outlined),
                selectedIcon: Icon(Icons.dashboard),
                label: 'Beranda',
              ),
              const NavigationDestination(
                icon: Icon(Icons.park_outlined),
                selectedIcon: Icon(Icons.park),
                label: 'Pohon',
              ),
              const NavigationDestination(
                icon: Icon(Icons.qr_code_scanner),
                label: 'Scan QR',
              ),
              NavigationDestination(
                icon: Badge(
                  isLabelVisible: _viewModel.pendingCount > 0,
                  label: Text('${_viewModel.pendingCount}'),
                  child: const Icon(Icons.sync),
                ),
                label: 'Sinkron',
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildHomeTab(BuildContext context) {
    final theme = Theme.of(context);

    return RefreshIndicator(
      onRefresh: _viewModel.syncNow,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Halo, ${widget.session.userName}',
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    widget.session.userEmail,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: Colors.grey[700],
                    ),
                  ),
                  if (_viewModel.lastSyncAt != null) ...[
                    const SizedBox(height: 8),
                    Text(
                      'Sinkron terakhir: ${_viewModel.lastSyncAt}',
                      style: theme.textTheme.bodySmall,
                    ),
                  ],
                  const SizedBox(height: 10),
                  _SyncStatusBanner(
                    state: _viewModel.syncState,
                    message: _viewModel.statusMessage,
                    hasStaleLocalData: _viewModel.hasStaleLocalData,
                  ),
                  if (_viewModel.sessionExpired) ...[
                    const SizedBox(height: 10),
                    OutlinedButton.icon(
                      onPressed: () async {
                        await widget.authRepository.logout();
                        if (mounted) {
                          widget.onLogout();
                        }
                      },
                      icon: const Icon(Icons.login),
                      label: const Text('Login Ulang (Data Offline Tetap Aman)'),
                    ),
                  ],
                  const SizedBox(height: 12),
                  FilledButton.icon(
                    onPressed: _viewModel.isSyncing ? null : _viewModel.syncNow,
                    icon: _viewModel.isSyncing
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : const Icon(Icons.sync),
                    label: Text(
                      _viewModel.isSyncing
                          ? 'Menyinkronkan...'
                          : (_viewModel.syncState ==
                                      DashboardSyncState.failed ||
                                  _viewModel.syncState ==
                                      DashboardSyncState.localReadError
                              ? 'Coba Lagi Sinkronisasi'
                              : 'Sinkronkan Sekarang'),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _StatCard(
                  label: 'Kebun Tugas',
                  value: _viewModel.isInitialLoading
                      ? '...'
                      : (_viewModel.hasLocalReadError &&
                              _viewModel.gardens.isEmpty
                          ? '—'
                          : '${_viewModel.gardens.length}'),
                  icon: Icons.map_outlined,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _StatCard(
                  label: 'Pohon Lokal',
                  value: _viewModel.isInitialLoading
                      ? '...'
                      : (_viewModel.hasLocalReadError &&
                              _viewModel.trees.isEmpty
                          ? '—'
                          : '${_viewModel.trees.length}'),
                  icon: Icons.park_outlined,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _StatCard(
                  label: 'Antrean Lokal',
                  value: _viewModel.isInitialLoading
                      ? '...'
                      : (_viewModel.hasLocalReadError &&
                              _viewModel.queue.isEmpty
                          ? '—'
                          : '${_viewModel.pendingCount}'),
                  icon: Icons.cloud_upload_outlined,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(
            'Kebun Penugasan Anda',
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          if (_viewModel.isInitialLoading)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(20),
                child: Row(
                  children: [
                    SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    ),
                    SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Memuat data kebun dan pohon dari penyimpanan lokal...',
                      ),
                    ),
                  ],
                ),
              ),
            )
          else if (_viewModel.hasLocalReadError && _viewModel.gardens.isEmpty)
            Card(
              color: theme.colorScheme.errorContainer,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          Icons.storage_outlined,
                          color: theme.colorScheme.onErrorContainer,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            'Data lokal belum dapat dibaca',
                            style: theme.textTheme.titleSmall?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: theme.colorScheme.onErrorContainer,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      _viewModel.statusMessage ??
                          'Penyimpanan lokal belum tersedia. Coba muat ulang data.',
                      style: TextStyle(
                        color: theme.colorScheme.onErrorContainer,
                      ),
                    ),
                    const SizedBox(height: 10),
                    OutlinedButton.icon(
                      onPressed:
                          _viewModel.isLoading ? null : _viewModel.refreshLocalData,
                      icon: const Icon(Icons.refresh),
                      label: const Text('Coba lagi'),
                    ),
                  ],
                ),
              ),
            )
          else if (_viewModel.permissionDenied && _viewModel.gardens.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Text(
                  'Akun Anda (${widget.session.roles.isEmpty ? "tanpa role" : widget.session.roles.join(", ")}) belum memiliki izin sinkronisasi. Hubungi admin untuk memeriksa izin akun Anda.',
                ),
              ),
            )
          else if (_viewModel.gardens.isEmpty &&
              _viewModel.syncState == DashboardSyncState.emptyScope)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: Text(
                  'Belum ada kebun dalam cakupan akun Anda. Minta admin memeriksa penugasan kebun/blok atau relasi kepemilikan Anda.',
                ),
              ),
            )
          else if (_viewModel.gardens.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: Text(
                  'Belum disinkronkan. Tekan "Sinkronkan Sekarang" saat terhubung ke server untuk memuat kebun penugasan.',
                ),
              ),
            )
          else
            ..._viewModel.gardens.map(
              (garden) {
                final metaParts = <String>[
                  if (garden.blockName != null && garden.blockName!.isNotEmpty)
                    garden.blockName!,
                  if (garden.villageName != null &&
                      garden.villageName!.isNotEmpty)
                    garden.villageName!,
                  '${garden.treeCount} pohon',
                ];
                return Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    leading: const Icon(Icons.forest_outlined),
                    title: Text(garden.name),
                    subtitle: Text(metaParts.join(' • ')),
                    trailing: garden.areaHectares != null
                        ? Text('${garden.areaHectares!.toStringAsFixed(2)} Ha')
                        : const Icon(Icons.chevron_right),
                    onTap: () => setState(() {
                      _selectedGardenFilterId = garden.id;
                      _selectedIndex = 1;
                    }),
                  ),
                );
              },
            ),
        ],
      ),
    );
  }
}

class _SyncStatusBanner extends StatelessWidget {
  const _SyncStatusBanner({
    required this.state,
    required this.message,
    required this.hasStaleLocalData,
  });

  final DashboardSyncState state;
  final String? message;
  final bool hasStaleLocalData;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final (IconData icon, String label, Color fg, Color bg) = switch (state) {
      DashboardSyncState.synced => (
          Icons.check_circle_outline,
          'Tersinkron',
          Colors.green.shade900,
          Colors.green.shade50,
        ),
      DashboardSyncState.syncing => (
          Icons.sync,
          'Menyinkronkan',
          Colors.blue.shade900,
          Colors.blue.shade50,
        ),
      DashboardSyncState.notSynced => (
          Icons.cloud_off_outlined,
          'Belum disinkronkan',
          Colors.grey.shade800,
          Colors.grey.shade100,
        ),
      DashboardSyncState.emptyScope => (
          Icons.info_outline,
          'Belum ada kebun dalam cakupan akun',
          Colors.amber.shade900,
          Colors.amber.shade50,
        ),
      DashboardSyncState.conflict => (
          Icons.warning_amber_rounded,
          'Konflik',
          Colors.orange.shade900,
          Colors.orange.shade50,
        ),
      DashboardSyncState.permissionDenied => (
          Icons.lock_outline,
          'Izin ditolak',
          theme.colorScheme.error,
          theme.colorScheme.errorContainer,
        ),
      DashboardSyncState.localReadError => (
          Icons.storage_outlined,
          'Data lokal tidak dapat dibaca',
          theme.colorScheme.error,
          theme.colorScheme.errorContainer,
        ),
      DashboardSyncState.sessionExpired => (
          Icons.key_off_outlined,
          'Sesi berakhir',
          theme.colorScheme.error,
          theme.colorScheme.errorContainer,
        ),
      DashboardSyncState.failed => (
          Icons.error_outline,
          'Gagal',
          theme.colorScheme.error,
          theme.colorScheme.errorContainer,
        ),
    };

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: fg.withValues(alpha: 0.28)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 18, color: fg),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  label,
                  style: TextStyle(
                    color: fg,
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                  ),
                ),
              ),
              if (hasStaleLocalData)
                Text(
                  'Data lama',
                  style: TextStyle(
                    color: fg,
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                  ),
                ),
            ],
          ),
          if (message != null && message!.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              message!,
              style: TextStyle(
                color: fg,
                fontSize: 13,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({
    required this.label,
    required this.value,
    required this.icon,
  });

  final String label;
  final String value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            Icon(icon, color: theme.colorScheme.primary),
            const SizedBox(height: 6),
            Text(
              value,
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              label,
              textAlign: TextAlign.center,
              style: theme.textTheme.bodySmall,
            ),
          ],
        ),
      ),
    );
  }
}
