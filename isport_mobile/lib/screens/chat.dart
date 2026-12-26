import 'dart:async';

import 'package:flutter/material.dart';

import '../api.dart';
import '../models.dart';
import '../widgets.dart';

/// Chat d'un événement, actualisé toutes les 10 secondes comme sur le web
class ChatPanel extends StatefulWidget {
  const ChatPanel(this.eventId, {super.key, required this.readOnly});
  final int eventId;
  final bool readOnly;

  @override
  State<ChatPanel> createState() => _ChatPanelState();
}

class _ChatPanelState extends State<ChatPanel> {
  final text = TextEditingController();
  List messages = [];
  Timer? timer;
  bool sending = false;

  String get path => '/events/${widget.eventId}/messages';

  @override
  void initState() {
    super.initState();
    load();
    timer = Timer.periodic(const Duration(seconds: 10), (_) => load());
  }

  @override
  void dispose() {
    timer?.cancel();
    text.dispose();
    super.dispose();
  }

  Future<void> load() async {
    try {
      final list = await Api.get(path) as List;
      if (mounted) setState(() => messages = list);
    } catch (_) {
      // Nouvel essai au prochain passage
    }
  }

  Future<void> send() async {
    final content = text.text.trim();
    if (content.isEmpty || sending) return;
    sending = true;
    try {
      await Api.post(path, {'content': content});
      text.clear();
      await load();
    } catch (e) {
      if (mounted) showMessage(context, errorText(e));
    }
    sending = false;
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionTitle("Chat de l'événement"),
        if (messages.isEmpty) const Text('Aucun message pour le moment.'),
        for (final m in messages)
          Card(
            child: ListTile(
              title: Text(m['content']),
              subtitle: Text(
                '${m['sender']['username']} • '
                '${formatDateTime(DateTime.parse(m['createdAt']))}',
              ),
            ),
          ),
        if (!widget.readOnly)
          TextField(
            controller: text,
            onSubmitted: (_) => send(),
            decoration: InputDecoration(
              hintText: 'Votre message',
              suffixIcon: IconButton(
                icon: const Icon(Icons.send),
                onPressed: send,
              ),
            ),
          ),
      ],
    );
  }
}
