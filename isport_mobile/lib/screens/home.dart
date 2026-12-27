import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import '../theme.dart';
import '../widgets.dart';
import 'login.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key, required this.onSelect});
  final void Function(int) onSelect;

  /// Visiteur : titres récents. Connecté : événements des sports préférés.
  Future<(List<Event>, List<String>)> load() async {
    if (!Api.loggedIn.value) {
      final recent = await Api.get('/events/recent?limit=4') as List;
      return (<Event>[], [for (final e in recent) e['title'].toString()]);
    }
    final events = await fetchEvents();
    final sports = await Api.get('/preferences/favorite-sports') as List;
    final list = events
        .where(
          (e) =>
              e.open && !e.mine && (sports.isEmpty || sports.contains(e.sport)),
        )
        .take(4)
        .toList();
    return (list, <String>[]);
  }

  @override
  Widget build(BuildContext context) {
    return Loader(
      load: load,
      builder: (context, data, reload) {
        final (events, titles) = data;
        return ListView(
          padding: const EdgeInsets.all(16),
          children: [
            _hero(context),
            const SizedBox(height: 20),
            SectionTitle(
              Api.loggedIn.value
                  ? 'Recommandés pour vous'
                  : 'Événements récents',
            ),
            if (events.isEmpty && titles.isEmpty)
              const Text('Aucun événement à venir pour le moment.'),
            for (final e in events) EventCard(e, onChanged: reload),
            for (final title in titles)
              Card(
                child: ListTile(
                  title: Text(title),
                  trailing: const Icon(Icons.expand_more),
                  onTap: () => openRegister(context),
                ),
              ),
          ],
        );
      },
    );
  }

  Widget _hero(BuildContext context) {
    const big = TextStyle(
      fontSize: 48,
      height: 1,
      fontWeight: FontWeight.w900,
      fontStyle: FontStyle.italic,
      color: Colors.white,
    );
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(28),
        gradient: const LinearGradient(
          colors: [deep, blue, Color(0xFF2F86DB)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text.rich(
            TextSpan(
              style: big,
              children: [
                TextSpan(text: 'Jouez.\nBougez.\n'),
                TextSpan(
                  text: 'Ensemble.',
                  style: TextStyle(color: volt),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          const Text(
            'Trouvez un match près de chez vous, ou organisez le vôtre.',
            style: TextStyle(color: Colors.white, fontSize: 16),
          ),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            children: [
              FilledButton(
                style: FilledButton.styleFrom(
                  backgroundColor: volt,
                  foregroundColor: ink,
                ),
                onPressed: () => onSelect(1),
                child: const Text('Voir les événements'),
              ),
              OutlinedButton(
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: const BorderSide(color: Colors.white, width: 2),
                ),
                onPressed: () => onSelect(2),
                child: const Text('Organiser un match'),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
