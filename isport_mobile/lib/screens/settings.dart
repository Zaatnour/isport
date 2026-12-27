import 'package:flutter/material.dart';

import '../api.dart';
import '../widgets.dart';
import 'events.dart';

/// Envoie au serveur, affiche le résultat et revient au profil
Future<void> save(BuildContext context, Future<dynamic> Function() send) async {
  try {
    await send();
    if (!context.mounted) return;
    showMessage(context, 'Enregistré.');
    Navigator.pop(context);
  } catch (e) {
    if (!context.mounted) return;
    final wrongPassword = e is ApiError && e.status == 403;
    showMessage(
      context,
      wrongPassword ? 'Mot de passe actuel incorrect.' : errorText(e),
    );
  }
}

Widget page(String title, List<Widget> children) => Scaffold(
  appBar: AppBar(title: Text(title)),
  body: SingleChildScrollView(
    padding: const EdgeInsets.all(20),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: children,
    ),
  ),
);

Widget input(TextEditingController c, String label, {bool hidden = false}) =>
    Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextField(
        controller: c,
        obscureText: hidden,
        decoration: InputDecoration(labelText: label),
      ),
    );

class EditProfileScreen extends StatefulWidget {
  const EditProfileScreen(this.user, {super.key});
  final Map<String, dynamic> user;

  @override
  State<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends State<EditProfileScreen> {
  late final username = TextEditingController(text: widget.user['username']);
  late final bio = TextEditingController(text: widget.user['bio'] ?? '');

  @override
  Widget build(BuildContext context) => page('Modifier le profil', [
    input(username, 'Identifiant'),
    input(bio, 'Biographie'),
    FilledButton(
      onPressed: () => save(
        context,
        () => Api.patch('/profile/me', {
          'username': username.text.trim(),
          'bio': bio.text.trim(),
        }),
      ),
      child: const Text('Enregistrer'),
    ),
  ]);
}

class PasswordScreen extends StatefulWidget {
  const PasswordScreen({super.key});

  @override
  State<PasswordScreen> createState() => _PasswordScreenState();
}

class _PasswordScreenState extends State<PasswordScreen> {
  final current = TextEditingController();
  final next = TextEditingController();
  final confirm = TextEditingController();

  void submit() {
    final strong = RegExp(
      r'^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,100}$',
    );
    if (current.text.isEmpty || !strong.hasMatch(next.text)) {
      showMessage(
        context,
        'Nouveau mot de passe : 8 caractères, majuscule, chiffre, symbole.',
      );
    } else if (next.text != confirm.text) {
      showMessage(context, 'Les mots de passe ne correspondent pas.');
    } else {
      save(
        context,
        () => Api.patch('/profile/me/password', {
          'currentPassword': current.text,
          'newPassword': next.text,
        }),
      );
    }
  }

  @override
  Widget build(BuildContext context) => page('Sécurité', [
    input(current, 'Mot de passe actuel', hidden: true),
    input(next, 'Nouveau mot de passe', hidden: true),
    input(confirm, 'Confirmation', hidden: true),
    FilledButton(
      onPressed: submit,
      child: const Text('Modifier le mot de passe'),
    ),
  ]);
}

class SportsScreen extends StatefulWidget {
  const SportsScreen({super.key});

  @override
  State<SportsScreen> createState() => _SportsScreenState();
}

class _SportsScreenState extends State<SportsScreen> {
  Set<String>? selected; // null tant que le serveur n'a pas répondu

  @override
  void initState() {
    super.initState();
    load();
  }

  Future<void> load() async {
    try {
      final list = await Api.get('/preferences/favorite-sports') as List;
      if (mounted) setState(() => selected = list.cast<String>().toSet());
    } catch (e) {
      if (mounted) showMessage(context, errorText(e));
    }
  }

  @override
  Widget build(BuildContext context) => page('Sports préférés', [
    if (selected == null)
      const Center(child: CircularProgressIndicator())
    else ...[
      for (final s in sports)
        CheckboxListTile(
          title: Text(s),
          value: selected!.contains(s),
          onChanged: (v) =>
              setState(() => v! ? selected!.add(s) : selected!.remove(s)),
        ),
      FilledButton(
        onPressed: () => save(
          context,
          () => Api.put('/preferences/favorite-sports', {
            'sports': selected!.toList(),
          }),
        ),
        child: const Text('Enregistrer'),
      ),
    ],
  ]);
}
