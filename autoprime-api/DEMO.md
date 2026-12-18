# Démonstration AutoPrime

La branche `demo` utilise des données fictives séparées du site normal.

1. Définir `SPRING_PROFILES_ACTIVE=demo` et `DEMO_ADMIN_MOT_DE_PASSE` dans l'environnement privé de l'API, puis lancer `./mvnw spring-boot:run` depuis `autoprime-api/`.
2. Depuis `autoprime-web/`, lancer `pnpm dev` puis ouvrir `http://localhost:5173`.
3. Connexion admin de démonstration : `dev` et le mot de passe défini dans `DEMO_ADMIN_MOT_DE_PASSE`.

Le profil `demo` utilise `autoprime-demo.db` et `uploads-demo/`. Il initialise uniquement les tables vides, applique une présentation Atelier AbcMotors avec des photos de véhicules, et ne modifie pas `autoprime.db` ni `uploads/`. Tous les messages, demandes, avis et annonces sont fictifs; les coordonnées AbcMotors sont celles définies pour cette démonstration. Le profil est désactivé par défaut; ne l'active sur un serveur accessible publiquement qu'avec un mot de passe fort, défini hors du dépôt.