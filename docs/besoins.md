# Besoins

## Acteurs
- **Visiteur** : non inscrit, voit uniquement la page d'accueil. S'il clique sur un événement, un formulaire d'inscription s'affiche.
- **Utilisateur** : inscrit et connecté. Il est **organisateur** des événements qu'il crée et **participant** de ceux qu'il rejoint.

## Besoins non fonctionnels
**Ergonomie**
- Rejoindre un événement depuis les résultats en 2 actions maximum.
- Actions principales (rechercher, rejoindre, quitter, créer) accessibles en un clic depuis le tableau de bord, sans défilement.

**Sécurité**
- Authentification par JWT.
- Mot de passe : 8 caractères minimum.
- Un utilisateur ne modifie que son propre profil et sa propre photo.

**Traçabilité**
- Chaque création, « rejoindre » et « quitter » est enregistré (utilisateur, événement, date/heure).
- Historique et statistiques calculés à partir de ces traces.

## Hypothèses de l'équipe
- L'organisateur peut annuler son événement ; les participants sont notifiés.
- Sports préférés facultatifs ; l'accueil affiche alors les événements de ces sports.
- Le visiteur ne peut ni consulter ni rejoindre les événements.
