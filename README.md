# STAR Desk

Application web de gestion centralisée des demandes et des documents clients, réalisée lors d'un stage de perfectionnement chez **Star Assurances** (ISET Charguia, DSI, 2025/2026).

STAR Desk intervient en amont du système central de la STAR : elle remplace les dossiers papier et les déplacements en agence par un espace en ligne où chaque demande est déposée, suivie et traitée.

## Fonctionnalités

**Client**
- Inscription (compte activé par l'administrateur) et connexion
- Soumission d'une demande avec formulaire dynamique et documents requis
- Suivi de l'état des demandes, modification/suppression selon le statut, notifications

**Agent**
- Consultation des demandes qui lui sont affectées
- Téléchargement des documents, commentaires, changement de statut

**Administrateur**
- Vue de toutes les demandes, affectation aux agents, approbation ou rejet
- Gestion des agents (ajout, modification, désactivation avec réaffectation)
- Gestion des types de demandes (champs et documents requis, activation/désactivation)

## Technologies

- Frontend : Angular 20
- Backend : Node.js, Express 5 (multer pour l'upload des documents, cors, morgan)
- Base de données : MySQL

## Lancer le projet

Prérequis : Node.js et MySQL (XAMPP/WAMP convient).

```bash
git clone https://github.com/ebenali14-spec/starDesk.git
cd starDesk
```

**Backend**
```bash
cd backend
npm install
node app.js
```

**Frontend**
```bash
cd frontend
npm install
npm start
```


## Auteure

**Eya Benali** — encadrée par M. Faouzi Hamdi
