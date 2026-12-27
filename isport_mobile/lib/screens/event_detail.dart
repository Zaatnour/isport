import 'package:flutter/material.dart';
import 'package:latlong2/latlong.dart';

import '../api.dart';
import '../models.dart';
import '../widgets.dart';
import 'chat.dart';
import 'map.dart';

class EventDetailScreen extends StatelessWidget {
  const EventDetailScreen(this.eventId, {super.key});
  final int eventId;

  Future<void> action(
    BuildContext context,
    String question,
    Future<dynamic> Function() run,
    String success,
    VoidCallback reload,
  ) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        content: Text(question),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(c, false),
            child: const Text('Non'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(c, true),
            child: const Text('Oui'),
          ),
        ],
      ),
    );
    if (ok != true) return;
    try {
      await run();
      if (context.mounted) showMessage(context, success);
    } catch (e) {
      if (context.mounted) showMessage(context, errorText(e));
    }
    reload();
  }

  Widget line(String label, String value) => Padding(
    padding: const EdgeInsets.only(bottom: 6),
    child: Text('$label : $value'),
  );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('ISPORT')),
      body: Loader(
        load: () async => Event.fromJson(await Api.get('/events/$eventId')),
        builder: (context, e, reload) => SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SectionTitle(e.title),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      line('Statut', e.status),
                      line('Sport', e.sport),
                      line('Date et heure', formatDateTime(e.start)),
                      line('Organisateur', e.organizer),
                      line('Participants', '${e.total} / ${e.max}'),
                      line('Places restantes', '${e.remaining}'),
                      line(
                        'Description',
                        e.description.isEmpty
                            ? 'Aucune description.'
                            : e.description,
                      ),
                      Wrap(
                        spacing: 6,
                        children: [
                          for (final p in e.participants) Chip(label: Text(p)),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              if (e.open && !e.mine && e.participating)
                OutlinedButton(
                  onPressed: () => action(
                    context,
                    'Voulez-vous vraiment quitter cet événement ?',
                    () => Api.post('/participations/$eventId/leave'),
                    "Vous avez quitté l'événement.",
                    reload,
                  ),
                  child: const Text("Quitter l'événement"),
                ),
              if (e.open && !e.mine && !e.participating && !e.full)
                FilledButton(
                  onPressed: () async {
                    await join(context, eventId);
                    reload();
                  },
                  child: const Text('PARTICIPER'),
                ),
              if (e.open && e.mine)
                OutlinedButton(
                  onPressed: () => action(
                    context,
                    'Annuler cet événement ? Les participants seront prévenus.',
                    () => Api.patch('/events/$eventId/cancel'),
                    "L'événement a été annulé.",
                    reload,
                  ),
                  child: const Text("Annuler l'événement"),
                ),
              const SizedBox(height: 12),
              SectionTitle(e.location.isEmpty ? 'Emplacement' : e.location),
              if (e.latitude != null && e.longitude != null)
                MapView(point: LatLng(e.latitude!, e.longitude!)),
              const SizedBox(height: 16),
              if (e.mine || e.participating)
                ChatPanel(eventId, readOnly: e.cancelled)
              else
                const Text('Rejoignez cet événement pour accéder au chat.'),
            ],
          ),
        ),
      ),
    );
  }
}
