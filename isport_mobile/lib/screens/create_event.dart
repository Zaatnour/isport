import 'package:flutter/material.dart';
import 'package:latlong2/latlong.dart';

import '../api.dart';
import '../models.dart';
import '../widgets.dart';
import 'events.dart';
import 'map.dart';

class CreateEventScreen extends StatefulWidget {
  const CreateEventScreen({super.key, required this.onCreated});
  final VoidCallback onCreated;

  @override
  State<CreateEventScreen> createState() => _CreateEventScreenState();
}

class _CreateEventScreenState extends State<CreateEventScreen> {
  final form = GlobalKey<FormState>();
  final title = TextEditingController();
  final location = TextEditingController();
  final max = TextEditingController();
  final description = TextEditingController();
  String? sport;
  DateTime? date;
  TimeOfDay? time;
  LatLng? point;
  bool busy = false;

  @override
  void dispose() {
    for (final c in [title, location, max, description]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> submit() async {
    if (!form.currentState!.validate()) return;
    if (date == null || time == null || point == null) {
      showMessage(
        context,
        "Choisissez la date, l'heure et le point sur la carte.",
      );
      return;
    }
    setState(() => busy = true);
    final start = DateTime(
      date!.year,
      date!.month,
      date!.day,
      time!.hour,
      time!.minute,
    );
    try {
      await Api.post('/events', {
        'title': title.text.trim(),
        'sport': sport,
        'date': start.toIso8601String().substring(0, 10),
        'time': formatTime(start),
        'location': location.text.trim(),
        'latitude': point!.latitude,
        'longitude': point!.longitude,
        'maxParticipants': int.parse(max.text),
        'description': description.text.trim(),
      });
      if (!mounted) return;
      showMessage(context, 'Événement créé !');
      widget.onCreated();
    } catch (e) {
      if (!mounted) return;
      showMessage(context, errorText(e));
      setState(() => busy = false);
    }
  }

  Widget field(
    TextEditingController c,
    String label, {
    bool required = true,
    bool number = false,
    int lines = 1,
  }) => Padding(
    padding: const EdgeInsets.only(bottom: 14),
    child: TextFormField(
      controller: c,
      maxLines: lines,
      keyboardType: number ? TextInputType.number : null,
      decoration: InputDecoration(labelText: label),
      validator: (v) {
        if (required && (v == null || v.trim().isEmpty)) {
          return 'Champ obligatoire';
        }
        if (number && (int.tryParse(v!) ?? 0) < 2) {
          return 'Entrez un nombre entier au moins égal à 2';
        }
        return null;
      },
    ),
  );

  @override
  Widget build(BuildContext context) {
    // Pas de ListView : tous les champs doivent rester en mémoire pour la validation
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Form(
        key: form,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SectionTitle('Créer un événement'),
            field(title, 'Titre'),
            DropdownButtonFormField<String>(
              decoration: const InputDecoration(labelText: 'Sport'),
              items: [
                for (final s in sports)
                  DropdownMenuItem(value: s, child: Text(s)),
              ],
              onChanged: (v) => sport = v,
              validator: (v) => v == null ? 'Choisissez un sport' : null,
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () async {
                      final d = await showDatePicker(
                        context: context,
                        firstDate: DateTime.now(),
                        lastDate: DateTime.now().add(const Duration(days: 730)),
                      );
                      if (d != null) setState(() => date = d);
                    },
                    child: Text(date == null ? 'Date' : formatDay(date!)),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: OutlinedButton(
                    onPressed: () async {
                      final t = await showTimePicker(
                        context: context,
                        initialTime: TimeOfDay.now(),
                      );
                      if (t != null) setState(() => time = t);
                    },
                    child: Text(time?.format(context) ?? 'Heure'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            field(location, 'Nom du lieu'),
            field(max, 'Nombre maximum de participants', number: true),
            field(
              description,
              'Description (facultatif)',
              required: false,
              lines: 3,
            ),
            const Text('Touchez la carte pour placer le lieu :'),
            const SizedBox(height: 8),
            MapView(point: point, onTap: (p) => setState(() => point = p)),
            const SizedBox(height: 16),
            FilledButton(
              onPressed: busy ? null : submit,
              child: const Text("CRÉER L'ÉVÉNEMENT"),
            ),
          ],
        ),
      ),
    );
  }
}
