import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import '../widgets.dart';
import 'event_detail.dart';

/// Cloche avec le nombre de notifications non lues
class NotificationBell extends StatefulWidget {
  const NotificationBell({super.key});

  @override
  State<NotificationBell> createState() => _NotificationBellState();
}

class _NotificationBellState extends State<NotificationBell> {
  int unread = 0;

  @override
  void initState() {
    super.initState();
    load();
  }

  Future<void> load() async {
    try {
      final list = await Api.get('/notifications') as List;
      if (mounted) {
        setState(() => unread = list.where((n) => n['readAt'] == null).length);
      }
    } catch (_) {
      // La cloche reste sans compteur
    }
  }

  @override
  Widget build(BuildContext context) => IconButton(
    icon: Badge(
      isLabelVisible: unread > 0,
      label: Text('$unread'),
      child: const Icon(Icons.notifications),
    ),
    onPressed: () async {
      await Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => const NotificationsScreen()),
      );
      load();
    },
  );
}

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: Loader(
        load: () async => await Api.get('/notifications') as List,
        builder: (context, list, reload) => ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (list.isEmpty) const Text('Aucune notification.'),
            for (final n in list)
              Card(
                child: ListTile(
                  leading: Icon(
                    n['readAt'] == null
                        ? Icons.mark_email_unread
                        : Icons.drafts,
                  ),
                  title: Text(n['title'] ?? 'Notification'),
                  subtitle: Text(
                    '${n['body'] ?? ''}\n'
                    '${formatDateTime(DateTime.parse(n['createdAt']))}',
                  ),
                  onTap: () async {
                    try {
                      await Api.patch('/notifications/${n['id']}/read');
                    } catch (_) {
                      // L'ouverture de l'événement reste possible
                    }
                    if (!context.mounted) return;
                    if (n['eventId'] != null) {
                      await Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => EventDetailScreen(n['eventId']),
                        ),
                      );
                    }
                    reload();
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }
}
