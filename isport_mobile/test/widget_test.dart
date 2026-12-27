import 'package:flutter_test/flutter_test.dart';
import 'package:isport_mobile/models.dart';

void main() {
  test('lecture d\'un événement du backend', () {
    final e = Event.fromJson({
      'id': 1,
      'title': 'Match',
      'date': '2030-01-15',
      'time': '18:30:00',
      'remainingPlaces': 0,
      'status': 'ACTIVE',
    });
    expect(formatDateTime(e.start), '15/01/2030 à 18:30');
    expect(e.status, 'Complet');
  });
}
