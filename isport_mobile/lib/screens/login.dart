import 'package:flutter/material.dart';

import '../api.dart';
import '../widgets.dart';

void openLogin(BuildContext context) => Navigator.push(
  context,
  MaterialPageRoute(builder: (_) => const AuthScreen(false)),
);

void openRegister(BuildContext context) => Navigator.push(
  context,
  MaterialPageRoute(builder: (_) => const AuthScreen(true)),
);

/// Un seul écran pour la connexion et l'inscription
class AuthScreen extends StatefulWidget {
  const AuthScreen(this.register, {super.key});
  final bool register;

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final form = GlobalKey<FormState>();
  final username = TextEditingController();
  final email = TextEditingController();
  final password = TextEditingController();
  final confirm = TextEditingController();
  late bool register = widget.register;
  bool busy = false;
  String error = '';

  @override
  void dispose() {
    for (final c in [username, email, password, confirm]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> submit() async {
    if (!form.currentState!.validate()) return;
    setState(() {
      busy = true;
      error = '';
    });
    try {
      if (register) {
        await Api.post('/auth/register', {
          'username': username.text.trim(),
          'email': email.text.trim(),
          'password': password.text,
        });
        if (!mounted) return;
        showMessage(context, 'Compte créé. Connectez-vous.');
        setState(() => register = false);
      } else {
        final data = await Api.post('/auth/login', {
          'email': email.text.trim(),
          'password': password.text,
        });
        await Api.saveToken(data['token']);
        if (mounted) Navigator.pop(context);
      }
    } catch (e) {
      if (e is ApiError && e.data['emailError'] == true) {
        error = 'E-mail incorrect ou compte inexistant.';
      } else if (e is ApiError && e.data['passwordError'] == true) {
        error = 'Mot de passe incorrect. Veuillez réessayer.';
      } else {
        error = errorText(e);
      }
    }
    if (mounted) setState(() => busy = false);
  }

  Widget field(
    TextEditingController c,
    String label, {
    bool hidden = false,
    String? Function(String)? check,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextFormField(
        controller: c,
        obscureText: hidden,
        decoration: InputDecoration(labelText: label),
        validator: (v) {
          if (v == null || v.trim().isEmpty) return 'Champ obligatoire';
          return check?.call(v);
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final strong = RegExp(
      r'^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,100}$',
    );
    return Scaffold(
      appBar: AppBar(title: Text(register ? "S'INSCRIRE" : 'SE CONNECTER')),
      body: Form(
        key: form,
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            if (register)
              field(
                username,
                'Identifiant',
                check: (v) =>
                    v.trim().length < 3 ? '3 caractères minimum' : null,
              ),
            field(email, 'E-mail'),
            field(
              password,
              'Mot de passe',
              hidden: true,
              check: (v) => register && !strong.hasMatch(v)
                  ? '8 caractères, une majuscule, un chiffre, un symbole'
                  : null,
            ),
            if (register)
              field(
                confirm,
                'Confirmer le mot de passe',
                hidden: true,
                check: (v) => v != password.text
                    ? 'Les mots de passe ne correspondent pas'
                    : null,
              ),
            if (error.isNotEmpty)
              Text(error, style: const TextStyle(color: Colors.red)),
            FilledButton(
              onPressed: busy ? null : submit,
              child: Text(register ? 'CRÉER UN COMPTE' : 'SE CONNECTER'),
            ),
            TextButton(
              onPressed: () => setState(() {
                register = !register;
                error = '';
              }),
              child: Text(
                register
                    ? 'Déjà un compte ? Se connecter'
                    : 'Pas encore de compte ? Créer un compte',
              ),
            ),
          ],
        ),
      ),
    );
  }
}
