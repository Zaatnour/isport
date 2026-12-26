import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'api.dart';
import 'screens/create_event.dart';
import 'screens/events.dart';
import 'screens/home.dart';
import 'screens/login.dart';
import 'screens/notifications.dart';
import 'screens/profile.dart';
import 'theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Api.loadToken();
  runApp(const ISportApp());
}

class ISportApp extends StatelessWidget {
  const ISportApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'iSport',
      debugShowCheckedModeBanner: false,
      theme: appTheme,
      navigatorKey: Api.navigatorKey,
      locale: const Locale('fr'),
      supportedLocales: const [Locale('fr')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: const Shell(),
    );
  }
}

/// Barre ACCUEIL / ÉVÉNEMENT / ORGANISER / PROFIL, comme sur le web.
class Shell extends StatefulWidget {
  const Shell({super.key});

  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> {
  int index = 0;
  int refresh = 0; // change pour recharger la page affichée

  @override
  void initState() {
    super.initState();
    Api.loggedIn.addListener(_onSessionChange);
  }

  @override
  void dispose() {
    Api.loggedIn.removeListener(_onSessionChange);
    super.dispose();
  }

  void _onSessionChange() => setState(() {
    index = 0;
    refresh++;
  });

  void select(int i) {
    // Un visiteur ne voit que l'accueil
    if (i != 0 && !Api.loggedIn.value) {
      openRegister(context);
      return;
    }
    setState(() {
      index = i;
      refresh++;
    });
  }

  @override
  Widget build(BuildContext context) {
    final key = ValueKey('$index-$refresh');
    final pages = [
      () => HomeScreen(key: key, onSelect: select),
      () => EventsScreen(key: key),
      () => CreateEventScreen(key: key, onCreated: () => select(1)),
      () => ProfileScreen(key: key),
    ];
    return Scaffold(
      appBar: AppBar(
        title: const Text('ISPORT'),
        actions: [
          if (Api.loggedIn.value)
            NotificationBell(key: key)
          else
            TextButton(
              onPressed: () => openLogin(context),
              child: const Text(
                'SE CONNECTER',
                style: TextStyle(color: volt, fontWeight: FontWeight.bold),
              ),
            ),
        ],
      ),
      body: pages[index](),
      bottomNavigationBar: NavigationBar(
        selectedIndex: index,
        onDestinationSelected: select,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home), label: 'Accueil'),
          NavigationDestination(icon: Icon(Icons.event), label: 'Événement'),
          NavigationDestination(
            icon: Icon(Icons.add_circle),
            label: 'Organiser',
          ),
          NavigationDestination(icon: Icon(Icons.person), label: 'Profil'),
        ],
      ),
    );
  }
}
