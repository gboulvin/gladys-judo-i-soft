# JUDO i-soft

Suivez votre adoucisseur JUDO i-soft dans Gladys : niveau de sel, jours de sel restants, compteur d'eau et cycles de régénération. Les données viennent du cloud JUDO (myjudo.eu) : l'adoucisseur doit être relié à votre compte JUDO.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin d'intégrations externes.
2. Cherchez **JUDO i-soft** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- **Compte JUDO** et **Mot de passe** : le compte de l'application JUDO. Le mot de passe est conservé comme un secret.
- **Alerte sel bas (jours)** : le déclencheur « sel bientôt épuisé » part sous ce nombre de jours de sel (14 par défaut).
- **Intervalle de rafraîchissement (s)** : fréquence de lecture du cloud (300 par défaut, 60 minimum).

Le bouton **Tester la connexion** vérifie le compte. Ouvrez ensuite l'onglet Découverte et ajoutez votre ou vos adoucisseurs.

## Appareils

Chaque adoucisseur expose : niveau de sel (%), autonomie en sel (jours), compteur d'eau (m³), régénération en cours (oui/non) et nombre de régénérations. Tout est en lecture seule.

## Scènes et tableaux de bord

- Déclencheurs : **Régénération démarrée** et **Sel bientôt épuisé** (avec l'adoucisseur et les jours restants comme variables).
- Action : **Rafraîchir les adoucisseurs** lit le cloud tout de suite et renvoie le nombre d'adoucisseurs lus.
- Widget **Adoucisseur** : valeurs en direct par adoucisseur, état de la régénération et bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-judo-i-soft/issues).
