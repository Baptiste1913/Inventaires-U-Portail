# Inventaires U · Portail d’installation

Le site statique guide les testeurs sur iPhone. Le bouton « Installer Inventaires U » ouvre l’invitation TestFlight. Le tiroir « Besoin d’aide ? » regroupe les trois étapes et le dépannage. Le chemin `/installation/` renvoie vers la page d’accueil. L’assistance et la page de confidentialité conservent leurs adresses historiques. Cette dernière est un document préparatoire, à finaliser avant la soumission App Store.

## Hébergement GitHub Pages

1. Publier la racine de la branche `main` du dépôt `Baptiste1913/Inventaires-U-Portail` avec GitHub Pages. Vérifier la page provisoire, les deux liens Apple et le QR code depuis un iPhone.
2. Confirmer que le domaine est vérifié pour le compte GitHub et que les utilisateurs de l’ancienne application web disposent d’une sauvegarde. Les données locales restent liées à leur origine. Le portail ne les transfère pas vers iOS.
3. Dans les réglages Pages de `Baptiste1913/Inventaire`, retirer le domaine personnalisé. Associer immédiatement `inventaires-u.com` au nouveau dépôt dans ses réglages Pages. L’enregistrement du domaine dans GitHub Pages crée le fichier CNAME lors d’une publication depuis la branche.
4. Vérifier le DNS, le certificat, puis activer HTTPS. Tester la racine et `/installation/`, puis les pages d’assistance et de confidentialité. Si nécessaire, revenir en arrière en retirant le domaine du portail avant de le rattacher à l’ancien dépôt.

## Maintenance

- Aucun paquet à installer. Pour une vérification locale, exécuter `python3 -m http.server 8080 --bind 127.0.0.1` dans le dossier du site.
- En cas de renouvellement du lien public TestFlight, mettre à jour les trois occurrences du lien dans `index.html` et le QR code `assets/invitation.svg`. Le bouton de copie utilise le lien du bloc de bienvenue.
- Safari décide de l’affichage du Smart App Banner à la première visite. Au rechargement sur iOS, le portail affiche son propre bandeau App Store en haut de page. Sa fermeture est temporaire. Si le lien de téléchargement de TestFlight change, modifier le bandeau, le lien sous le bouton principal, la première étape et la balise Apple.
- La session du navigateur mémorise l’étape consultée et, temporairement, le passage par le lien App Store pour mettre le bouton principal en évidence au retour. Le site ne vérifie ni la présence de TestFlight ni la disponibilité des builds.
- Conserver `sw.js` à la racine pour la transition des navigateurs qui utilisaient l’ancienne application. Le script ne supprime ni les caches ni les bases locales.
