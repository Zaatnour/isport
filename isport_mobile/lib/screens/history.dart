import 'package:flutter/material.dart';

import '../widgets.dart';

class HistoryScreen extends StatelessWidget {
  const HistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Historique')),
      body: Loader(
        load: () => fetchEvents('/profile/me/history'),
        builder: (context, events, reload) {
          final upcoming = events.where((e) => e.open && !e.left).toList();
          final past = events.where((e) => !e.open || e.left).toList().reversed;
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              for (final (title, list) in [
                ('À venir', upcoming),
                ('Passés', past.toList()),
              ]) ...[
                SectionTitle(title),
                if (list.isEmpty) const Text('Aucun événement.'),
                for (final e in list) EventCard(e, onChanged: reload),
              ],
            ],
          );
        },
      ),
    );
  }
}
