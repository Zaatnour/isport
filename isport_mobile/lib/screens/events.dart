import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import '../widgets.dart';

const sports = [
  'Football', 'Basketball', 'Tennis', 'Volleyball', //
  'Handball', 'Running', 'Padel', 'Cyclisme',
];

class EventsScreen extends StatefulWidget {
  const EventsScreen({super.key});

  @override
  State<EventsScreen> createState() => _EventsScreenState();
}

class _EventsScreenState extends State<EventsScreen> {
  String sport = '';
  String place = '';
  String availability = '';
  DateTime? date;
  bool forYou = false;

  Future<(List<Event>, List)> load() async => (
    await fetchEvents(),
    await Api.get('/preferences/favorite-sports') as List,
  );

  bool matches(Event e, List favorites) =>
      e.open &&
      (sport.isEmpty || e.sport == sport) &&
      e.location.toLowerCase().contains(place.trim().toLowerCase()) &&
      (date == null || DateUtils.isSameDay(date, e.start)) &&
      (availability.isEmpty || (availability == 'full') == e.full) &&
      (!forYou || favorites.contains(e.sport));

  Widget dropdown(
    String label,
    String value,
    Map<String, String> items,
    void Function(String) onChanged,
  ) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: DropdownButtonFormField<String>(
      initialValue: value,
      decoration: InputDecoration(labelText: label),
      items: [
        for (final i in items.entries)
          DropdownMenuItem(value: i.key, child: Text(i.value)),
      ],
      onChanged: (v) => setState(() => onChanged(v!)),
    ),
  );

  Widget filters() => ExpansionTile(
    title: const Text('FILTRE'),
    maintainState: true,
    children: [
      const SizedBox(height: 8),
      dropdown('Sport', sport, {
        '': 'Tous',
        for (final s in sports) s: s,
      }, (v) => sport = v),
      dropdown('Disponibilité', availability, {
        '': 'Tous',
        'free': 'Places disponibles',
        'full': 'Complet',
      }, (v) => availability = v),
      TextFormField(
        initialValue: place,
        decoration: const InputDecoration(labelText: 'Lieu'),
        onChanged: (v) => setState(() => place = v),
      ),
      Row(
        children: [
          TextButton.icon(
            icon: const Icon(Icons.calendar_today),
            label: Text(date == null ? 'Choisir une date' : formatDay(date!)),
            onPressed: () async {
              final d = await showDatePicker(
                context: context,
                firstDate: DateTime.now(),
                lastDate: DateTime.now().add(const Duration(days: 730)),
              );
              if (d != null) setState(() => date = d);
            },
          ),
          if (date != null)
            IconButton(
              icon: const Icon(Icons.clear),
              onPressed: () => setState(() => date = null),
            ),
        ],
      ),
    ],
  );

  @override
  Widget build(BuildContext context) {
    return Loader(
      load: load,
      builder: (context, data, reload) {
        final (events, favorites) = data;
        final visible = events.where((e) => matches(e, favorites)).toList();
        return ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const SectionTitle('Événements'),
            filters(),
            if (favorites.isNotEmpty)
              Align(
                alignment: Alignment.centerLeft,
                child: FilterChip(
                  label: const Text('POUR VOUS'),
                  selected: forYou,
                  onSelected: (v) => setState(() => forYou = v),
                ),
              ),
            const SizedBox(height: 10),
            if (visible.isEmpty)
              const Text('Aucun événement ne correspond à votre recherche.'),
            for (final e in visible) EventCard(e, onChanged: reload),
          ],
        );
      },
    );
  }
}
