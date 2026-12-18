# État de la publication des véhicules sur Facebook

Mis à jour le 18 décembre 2026.

## État actuel

La connexion à une Page Facebook est déjà établie dans l’application et l’action de publication d’un véhicule existe dans l’administration. La publication réelle reste en attente : dans l’environnement vérifié, `SITE_PUBLIC_URL` n’est pas définie. L’API utilise alors `http://localhost:5173` comme valeur de repli, puis refuse la publication avant d’appeler Facebook, car cette adresse n’est pas accessible publiquement en HTTPS.

Aucune publication réelle n’a été envoyée.

## Pour reprendre

Quand le site aura une adresse publique, définir côté API (dans `autoprime-api/.env` en local ou dans l’environnement du processus) :

```dotenv
SITE_PUBLIC_URL=https://adresse-publique-du-site.example
```

Utiliser le domaine HTTPS public réel du site, sans chemin de page et sans identifiants dans l’URL. Le site et les images des véhicules doivent être accessibles publiquement afin que Facebook puisse les consulter. Après avoir configuré cette variable, redémarrer l’API, puis lancer une publication manuelle depuis l’administration. La publication est immédiatement publique.

`SITE_PUBLIC_TELEPHONE` est facultative; elle ajoute un numéro au texte du post. Ces paramètres appartiennent au backend et ne doivent pas être placés dans le fichier `.env` du frontend.