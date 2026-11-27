import 'dart:async';
import 'package:material_ui/material_ui.dart';
import '../../../data/local/database_factory_initializer.dart';
import '../../../data/models/models.dart';
import '../../../data/repositories/offline_sync_repository.dart';
import 'tree_detail_screen.dart';

class TreeListScreen extends StatefulWidget {
  const TreeListScreen({
    super.key,
    required this.syncRepository,
    required this.onActivityRecorded,
    this.initialGardenId,
  });

  final OfflineSyncRepository syncRepository;
  final VoidCallback onActivityRecorded;
  final String? initialGardenId;

  @override
  State<TreeListScreen> createState() => _TreeListScreenState();
}

class _TreeListScreenState extends State<TreeListScreen> {
  final _searchController = TextEditingController();
  Timer? _debounceTimer;
  List<LocalGarden> _gardens = const [];
  List<LocalTree> _trees = const [];
  String? _selectedGardenId;
  String? _lastSyncAt;
  String? _readErrorMessage;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _selectedGardenId = widget.initialGardenId;
    _loadData();
  }

  @override
  void dispose() {
    _debounceTimer?.cancel();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData([String? query]) async {
    setState(() {
      _isLoading = true;
      _readErrorMessage = null;
    });

    try {
      final effectiveQuery = query ?? _searchController.text;
      final gardens = await widget.syncRepository.getGardens();
      final trees = await widget.syncRepository.getTrees(
        search: effectiveQuery,
        gardenId: _selectedGardenId,
      );
      final lastSyncAt = await widget.syncRepository.getLastSyncAt();

      if (mounted) {
        setState(() {
          _gardens = gardens;
          _trees = trees;
          _lastSyncAt = lastSyncAt;
          _isLoading = false;
        });
      }
    } on LocalDatabaseException catch (e) {
      debugPrint(
        'TreeListScreen LocalDatabaseException: ${e.technicalDetail ?? e.userMessage}',
      );
      if (mounted) {
        setState(() {
          _readErrorMessage = e.userMessage;
          _isLoading = false;
        });
      }
    } catch (e) {
      debugPrint('TreeListScreen load error: $e');
      if (mounted) {
        setState(() {
          _readErrorMessage =
              'Data pohon lokal belum dapat dibaca dari penyimpanan perangkat.';
          _isLoading = false;
        });
      }
    }
  }

  String _emptyMessage() {
    final hasQuery = _searchController.text.trim().isNotEmpty;
    if (hasQuery || _selectedGardenId != null) {
      return 'Tidak ada pohon lokal yang cocok dengan pencarian atau filter kebun.';
    }
    if (_lastSyncAt == null && _gardens.isEmpty) {
      return 'Belum disinkronkan. Buka tab Beranda lalu tekan "Sinkronkan Sekarang" untuk memuat data pohon.';
    }
    return 'Belum ada data pohon dalam cakupan kebun akun Anda.';
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 12, 12, 6),
          child: TextField(
            controller: _searchController,
            decoration: InputDecoration(
              hintText: 'Cari kode pohon, nama, atau varietas...',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: _searchController.text.isNotEmpty
                  ? IconButton(
                      tooltip: 'Hapus pencarian',
                      icon: const Icon(Icons.clear),
                      onPressed: () {
                        _searchController.clear();
                        _loadData('');
                      },
                    )
                  : null,
            ),
            onChanged: (val) {
              _debounceTimer?.cancel();
              _debounceTimer = Timer(const Duration(milliseconds: 80), () {
                _loadData(val);
              });
            },
          ),
        ),
        if (_gardens.isNotEmpty)
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: const Text('Semua Kebun'),
                    selected: _selectedGardenId == null,
                    onSelected: (_) {
                      setState(() => _selectedGardenId = null);
                      _loadData();
                    },
                  ),
                ),
                ..._gardens.map(
                  (garden) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text('${garden.name} (${garden.treeCount})'),
                      selected: _selectedGardenId == garden.id,
                      onSelected: (_) {
                        setState(() => _selectedGardenId = garden.id);
                        _loadData();
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
        const SizedBox(height: 6),
        Expanded(
          child: _isLoading
              ? const Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      CircularProgressIndicator(),
                      SizedBox(height: 12),
                      Text('Memuat data pohon dari penyimpanan lokal...'),
                    ],
                  ),
                )
              : _readErrorMessage != null && _trees.isEmpty
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Card(
                          color: theme.colorScheme.errorContainer,
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.storage_outlined,
                                  size: 32,
                                  color: theme.colorScheme.onErrorContainer,
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  'Gagal membaca data pohon lokal',
                                  style: theme.textTheme.titleSmall?.copyWith(
                                    fontWeight: FontWeight.bold,
                                    color: theme.colorScheme.onErrorContainer,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  _readErrorMessage!,
                                  textAlign: TextAlign.center,
                                  style: TextStyle(
                                    color: theme.colorScheme.onErrorContainer,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                OutlinedButton.icon(
                                  onPressed: () => _loadData(),
                                  icon: const Icon(Icons.refresh),
                                  label: const Text('Coba lagi'),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    )
                  : _trees.isEmpty
                      ? RefreshIndicator(
                          onRefresh: _loadData,
                          child: ListView(
                            padding: const EdgeInsets.all(24),
                            children: [
                              const SizedBox(height: 48),
                              Icon(
                                Icons.park_outlined,
                                size: 44,
                                color: Colors.grey[500],
                              ),
                              const SizedBox(height: 12),
                              Text(
                                _emptyMessage(),
                                textAlign: TextAlign.center,
                                style: theme.textTheme.bodyMedium,
                              ),
                            ],
                          ),
                        )
                      : RefreshIndicator(
                          onRefresh: _loadData,
                          child: ListView.builder(
                            padding: const EdgeInsets.symmetric(horizontal: 12),
                            itemCount: _trees.length,
                            itemBuilder: (context, index) {
                              final tree = _trees[index];
                              return Card(
                                margin: const EdgeInsets.only(bottom: 8),
                                child: ListTile(
                                  leading: CircleAvatar(
                                    child: Text(
                                      tree.treeCode.isNotEmpty
                                          ? tree.treeCode.substring(0, 1)
                                          : 'P',
                                    ),
                                  ),
                                  title: Text(
                                    '${tree.treeCode}${tree.treeName != null && tree.treeName!.isNotEmpty ? ' — ${tree.treeName}' : ''}',
                                  ),
                                  subtitle: Text(
                                    [
                                      tree.varietyName ?? 'Varietas -',
                                      if (tree.gardenName != null &&
                                          tree.gardenName!.isNotEmpty)
                                        tree.gardenName!,
                                    ].join(' • '),
                                  ),
                                  trailing: const Icon(Icons.chevron_right),
                                  onTap: () async {
                                    await Navigator.of(context).push(
                                      MaterialPageRoute<void>(
                                        builder: (_) => TreeDetailScreen(
                                          tree: tree,
                                          syncRepository:
                                              widget.syncRepository,
                                          onActivityRecorded:
                                              widget.onActivityRecorded,
                                        ),
                                      ),
                                    );
                                  },
                                ),
                              );
                            },
                          ),
                        ),
        ),
      ],
    );
  }
}
