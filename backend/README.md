# Backend : Spring Boot

Organisation **par feature**, avec les couches de l'architecture à l'intérieur de chaque feature :

```
com.isport
├── common/          Code partagé : config, security (JWT), exception
├── auth/            controller, service, repository, entity, dto
├── event/           (gestion des événements + consultation & recherche)
├── participation/
├── communication/   (chat + notifications)
├── profile/
└── preferences/
```
Règle : Controller → Service → Repository. Un module peut utiliser le *service* d'un autre module, jamais son repository.
