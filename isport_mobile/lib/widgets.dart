import 'package:flutter/material.dart';

import 'api.dart';
import 'models.dart';
import 'screens/event_detail.dart';
import 'theme.dart';

/// Charge des données et gère : attente, erreur, réessayer, tirer pour actualiser
class Loader<T> extends StatefulWidget {
  const Loader({super.key, required this.load, required this.builder});
  final Future<T> Function() load;
  final Widget Function(BuildContext, T data, VoidCallback reload) builder;

  @override
  State<Loader<T>> createState() => _LoaderState<T>();
}

class _LoaderState<T> extends State<Loader<T>> {
  late Future<T> future = widget.load();

  void reload() {
    if (mounted) {
      setState(() {
        future = widget.load();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<T>(
      future: future,
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(errorText(snapshot.error!)),
                const SizedBox(height: 8),
                FilledButton(onPressed: reload, child: const Text('Réessayer')),
              ],
            ),
          );
        }
        if (!snapshot.hasData) {
          return const Center(child: CircularProgressIndicator());
        }
        return RefreshIndicator(
          onRefresh: () async => reload(),
          child: widget.builder(context, snapshot.data as T, reload),
        );
      },
    );
  }
}

Future<List<Event>> fetchEvents([String path = '/events']) async {
  final list = await Api.get(path) as List;
  return [for (final j in list) Event.fromJson(j)]
    ..sort((a, b) => a.start.compareTo(b.start));
}

void showMessage(BuildContext context, String text) {
  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
}

Future<void> join(BuildContext context, int eventId) async {
  try {
    await Api.post('/participations/$eventId/join');
    if (context.mounted) showMessage(context, 'Inscription confirmée !');
  } catch (e) {
    if (context.mounted) showMessage(context, errorText(e));
  }
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 8, bottom: 12),
    child: Text(
      text,
      style: const TextStyle(
        fontSize: 24,
        fontWeight: FontWeight.w900,
        fontStyle: FontStyle.italic,
        color: ink,
      ),
    ),
  );
}

class EventCard extends StatelessWidget {
  const EventCard(this.event, {super.key, required this.onChanged});
  final Event event;
  final VoidCallback onChanged;

  @override
  Widget build(BuildContext context) {
    final e = event;
    final canJoin = e.open && !e.full && !e.mine && !e.participating;
    return Card(
      child: InkWell(
        onTap: () async {
          await Navigator.push(
            context,
            MaterialPageRoute(builder: (_) => EventDetailScreen(e.id)),
          );
          onChanged();
        },
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                e.title,
                style: const TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 6),
              Text('${e.sport} • ${formatDateTime(e.start)}'),
              if (e.location.isNotEmpty) Text(e.location),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    // L'historique ne donne pas le nombre de places restantes
                    child: Text(
                      e.remaining == null
                          ? e.status
                          : '${e.status} • ${e.remaining} place(s) restante(s)',
                    ),
                  ),
                  if (canJoin)
                    FilledButton(
                      onPressed: () async {
                        await join(context, e.id);
                        onChanged();
                      },
                      child: const Text('PARTICIPER'),
                    )
                  else if (e.participating)
                    const Chip(label: Text('INSCRIT'), backgroundColor: volt),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
