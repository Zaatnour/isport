/// Un événement tel que renvoyé par /events et /profile/me/history
class Event {
  Event.fromJson(Map<String, dynamic> j)
    : id = j['id'],
      title = j['title'] ?? '',
      sport = j['sport'] ?? '',
      description = j['description'] ?? '',
      start = DateTime.parse('${j['date']}T${j['time']}'),
      location = j['location'] ?? '',
      latitude = (j['latitude'] as num?)?.toDouble(),
      longitude = (j['longitude'] as num?)?.toDouble(),
      max = j['maxParticipants'] ?? 0,
      total = j['participantsCount'] ?? 0,
      remaining = j['remainingPlaces'],
      cancelled = j['status'] == 'CANCELLED',
      mine = j['mine'] == true,
      participating = j['participating'] == true,
      organizer = j['organizer']?['username'] ?? '',
      participants = [
        for (final p in j['participants'] ?? []) p['username'].toString(),
      ],
      role = j['role'] ?? '',
      left = j['participationStatus'] == 'LEFT';

  final int id, max, total;
  final int? remaining;
  final String title, sport, description, location, organizer, role;
  final DateTime start;
  final double? latitude, longitude;
  final bool cancelled, mine, participating, left;
  final List<String> participants;

  bool get past => start.isBefore(DateTime.now());
  bool get full => remaining == 0;
  bool get open => !past && !cancelled;
  String get status => cancelled
      ? 'Annulé'
      : past
      ? 'Passé'
      : full
      ? 'Complet'
      : 'Ouvert';
}

String _two(int n) => n.toString().padLeft(2, '0');
String formatDay(DateTime d) => '${_two(d.day)}/${_two(d.month)}/${d.year}';
String formatTime(DateTime d) => '${_two(d.hour)}:${_two(d.minute)}';
String formatDateTime(DateTime d) => '${formatDay(d)} à ${formatTime(d)}';
