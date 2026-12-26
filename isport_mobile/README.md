# iSport mobile (Flutter)

Utilise le même backend Spring Boot et la même base que le site web.

## Lancer
1. Démarrer PostgreSQL et le backend (port 8080).
2. Dans ce dossier :

       flutter create . --platforms=android --org tn.isport
       flutter pub get

3. Dans `android/app/src/main/AndroidManifest.xml` :
   - avant `<application` : `<uses-permission android:name="android.permission.INTERNET"/>`
   - dans la balise `<application ...>` : `android:usesCleartextTraffic="true"`
     (le backend local est en http ; à retirer avec un serveur https)
4. Émulateur Android : `flutter run`
   Téléphone réel (même Wi-Fi que le PC) :
   `flutter run --dart-define=API_URL=http://IP_DU_PC:8080/api`

## Organisation
- `lib/main.dart` : démarrage et barre de navigation
- `lib/api.dart` : appels HTTP, token JWT, messages d'erreur
- `lib/models.dart` : modèle Event et formats de date
- `lib/theme.dart` : couleurs du site web
- `lib/widgets.dart` : éléments réutilisés
- `lib/screens/` : un fichier par écran
