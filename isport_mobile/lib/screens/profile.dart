import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../api.dart';
import '../theme.dart';
import '../widgets.dart';
import 'history.dart';
import 'settings.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  Future<void> changePhoto(BuildContext context, VoidCallback reload) async {
    final image = await ImagePicker().pickImage(
      source: ImageSource.gallery,
      maxWidth: 1200,
    );
    if (image == null) return;
    try {
      await Api.uploadPhoto(image.path);
      reload();
    } catch (e) {
      if (context.mounted) showMessage(context, errorText(e));
    }
  }

  Widget stat(String label, int value, {Color color = paper}) => Expanded(
    child: Card(
      color: color,
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          children: [
            Text(
              '$value',
              style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w900),
            ),
            Text(label),
          ],
        ),
      ),
    ),
  );

  Widget menu(
    BuildContext context,
    IconData icon,
    String label,
    Widget page,
    VoidCallback reload,
  ) => Card(
    child: ListTile(
      leading: Icon(icon, color: blue),
      title: Text(label),
      onTap: () async {
        await Navigator.push(context, MaterialPageRoute(builder: (_) => page));
        reload();
      },
    ),
  );

  @override
  Widget build(BuildContext context) {
    return Loader(
      load: () async => await Api.get('/profile/me') as Map<String, dynamic>,
      builder: (context, user, reload) => ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const SectionTitle('Mon profil'),
          Center(
            child: GestureDetector(
              onTap: () => changePhoto(context, reload),
              child: CircleAvatar(
                radius: 52,
                backgroundColor: paper,
                backgroundImage: user['photoUrl'] == null
                    ? null
                    : NetworkImage(Api.fileUrl(user['photoUrl'])),
                child: user['photoUrl'] == null
                    ? const Icon(Icons.add_a_photo, size: 36, color: blue)
                    : null,
              ),
            ),
          ),
          const SizedBox(height: 10),
          Text(
            user['username'],
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
          ),
          Text(user['email'], textAlign: TextAlign.center),
          Text(
            user['bio'] ?? 'Aucune biographie pour le moment.',
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              stat('créés', user['createdEventsCount']),
              const SizedBox(width: 10),
              stat('rejoints', user['joinedEventsCount'], color: volt),
            ],
          ),
          menu(
            context,
            Icons.history,
            'Historique',
            const HistoryScreen(),
            reload,
          ),
          menu(
            context,
            Icons.edit,
            'Modifier le profil',
            EditProfileScreen(user),
            reload,
          ),
          menu(
            context,
            Icons.sports,
            'Sports préférés',
            const SportsScreen(),
            reload,
          ),
          menu(context, Icons.lock, 'Sécurité', const PasswordScreen(), reload),
          const Card(
            child: ListTile(
              leading: Icon(Icons.logout, color: blue),
              title: Text('Se déconnecter'),
              onTap: Api.logout,
            ),
          ),
        ],
      ),
    );
  }
}
