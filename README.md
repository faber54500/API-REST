# 🏃‍♂️ PerformanceSport API

Une API REST modern pour la gestion des performances sportives, construite avec **Hono**, **TypeORM** et **MySQL**.

## Table des matières

- [ Démarrage rapide](#-démarrage-rapide)
- [ Technologies utilisées](#️-technologies-utilisées)
- [ Structure du projet](#-structure-du-projet)
- [Configuration](#-configuration)
- [ Authentification par clés d'API](#-authentification-par-clés-dapi)
- [ Documentation de l'API](#-documentation-de-lapi)
- [ Tests](#-tests)
- [ Déploiement](#-déploiement)


## Démarrage rapide

### Prérequis

- [Node.js](https://nodejs.org/) (v18 ou supérieur)
- [Bun](https://bun.sh/) (runtime recommandé)
- [MySQL](https://www.mysql.com/) (v8.0 ou supérieur)
- [Git](https://git-scm.com/)

### Installation

1. **Cloner le repository**
   ```bash
   git clone https://github.com/faber54500/API-REST.git
   cd performancesport
   ```

2. **Installer les dépendances**
   ```bash
   bun install
   ```

3. **Configuration de l'environnement**
   ```bash
   cp .env.example .env
   ```
   
   Modifiez le fichier `.env` avec vos paramètres :
   ```env
   # Base de données
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=votre_utilisateur
   DB_PASSWORD=votre_mot_de_passe
   DB_NAME=performancesport

   # Serveur
   PORT=3000
   NODE_ENV=development
   ```

4. **Créer la base de données**
   ```sql
   CREATE DATABASE performancesport;
   ```

5. **Insérer les données de test**
   ```bash
   mysql -u votre_utilisateur -p performancesport < api_keys.sql
   ```

6. **Démarrer le serveur**
   ```bash
   bun run dev
   ```

   L'API sera accessible sur `http://localhost:3000`

## 🛠️ Technologies utilisées

- **[Hono](https://hono.dev/)** - Framework web ultra-rapide
- **[TypeORM](https://typeorm.io/)** - ORM TypeScript
- **[MySQL](https://www.mysql.com/)** - Base de données relationnelle
- **[Bun](https://bun.sh/)** - Runtime JavaScript rapide
- **[TypeScript](https://www.typescriptlang.org/)** - Typage statique

##  Structure du projet

```
performancesport/
├── src/
│   ├── config/
│   │   └── database.ts          # Configuration TypeORM
│   ├── controllers/
│   │   └── AthleteController.ts # Contrôleurs métier
│   ├── entities/
│   │   ├── Athlete.ts           # Modèle Athlete
│   │   ├── User.ts              # Modèle User
│   │   └── ApiKey.ts            # Modèle ApiKey
│   ├── middlewares/
│   │   └── apiKeyMiddleware.ts  # Middleware d'authentification
│   ├── repositories/
│   │   └── ApiKeyRepository.ts  # Repository pour les clés d'API
│   ├── routes/
│   │   └── public.ts            # Routes publiques
│   ├── services/
│   │   └── AthleteService.ts    # Services métier
│   ├── utils/
│   │   └── config.ts            # Configuration générale
│   └── index.ts                 # Point d'entrée
├── api_keys.sql                 # Script de données de test
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 🔧 Configuration

### Variables d'environnement

| Variable | Description | Valeur par défaut |
|----------|-------------|-------------------|
| `DB_HOST` | Hôte de la base de données | `localhost` |
| `DB_PORT` | Port de la base de données | `3306` |
| `DB_USER` | Utilisateur MySQL | - |
| `DB_PASSWORD` | Mot de passe MySQL | - |
| `DB_NAME` | Nom de la base de données | `performancesport` |
| `PORT` | Port du serveur | `3000` |
| `NODE_ENV` | Environnement | `development` |

### Configuration TypeORM

Le fichier `src/config/database.ts` configure :
-  Connexion MySQL
-  Synchronisation automatique (dev uniquement)
-  Gestion des entités
-  Logging des requêtes

## 🔐 Authentification par clés d'API

### Principe

L'API utilise un système de clés d'API pour sécuriser l'accès aux ressources sensibles.

### Routes protégées

- `GET /athletes/:id` - Nécessite une clé d'API valide

### Routes publiques

- `GET /athletes` - Accessible sans authentification

### Utilisation

#### Via en-tête HTTP (recommandé)
```bash
curl -H "x-api-key: user-key-12" http://localhost:3000/athletes/1
```

#### Via paramètre de requête
```bash
curl http://localhost:3000/athletes/1?api_key=user-key-12
```

### Clés d'API de test

| Clé | User ID | Status |
|-----|---------|--------|
('user-key-1', 1, 1)
('user-key-2', 2, 1)
('user-key-3', 3, 1)
('user-key-4', 4, 1)

### Codes de réponse

- **200** - Accès autorisé
- **401** - Clé d'API manquante
- **403** - Clé d'API invalide ou désactivée

## Documentation de l'API

### Endpoints disponibles

#### 🏃‍♂️ Athletes

##### GET /athletes
Récupère la liste de tous les athlètes.

**Réponse :**
```json
[
  {
    "id": 1,
    "nom": "Dupont",
    "prenom": "Jean",
    "age": 25,
    "sport": "Course à pied"
  }
]
```

##### GET /athletes/:id 🔐
Récupère un athlète spécifique par son ID.

**Authentification :** Clé d'API requise

**Paramètres :**
- `id` (number) - ID de l'athlète

**Réponse :**
```json
{
  "id": 1,
  "nom": "Dupont", 
  "prenom": "Jean",
  "age": 25,
  "sport": "Course à pied"
}
```

**Erreurs :**
- `400` - ID invalide
- `401` - Clé d'API manquante
- `403` - Clé d'API invalide
- `404` - Athlète non trouvé

## 🧪 Tests

### Tests manuels

#### Test 1 : Route publique
```bash
curl http://localhost:3000/athletes
# Attendu: 200 + liste des athlètes
```

#### Test 2 : Route protégée sans clé
```bash
curl http://localhost:3000/athletes/1
# Attendu: 401 "Clé API manquante"
```

#### Test 3 : Route protégée avec clé invalide
```bash
curl http://localhost:3000/athletes/1?api_key=invalid-key
# Attendu: 403 "Clé API invalide"
```

#### Test 4 : Route protégée avec clé valide
```bash
curl http://localhost:3000/athletes/1?api_key=user-key-12
# Attendu: 200 + données de l'athlète
```

### Collection Bruno

Une collection Bruno complète est disponible avec :
-  Toutes les requêtes HTTP
-  Tests automatisés
-  Assertions de validation
- Environnements (local/staging/prod)

## Déploiement

### Scripts disponibles

```bash
# Développement avec rechargement automatique
bun run dev

# Build pour la production
bun run build

# Démarrage en production
bun run start

# Vérification du code
bun run lint
```

### Production

1. **Variables d'environnement**
   ```env
   NODE_ENV=production
   DB_HOST=votre-db-prod.com
   ```

2. **Désactiver la synchronisation**
   ```typescript
   // Dans database.ts
   synchronize: false, // IMPORTANT en production
   ```

3. **Utiliser les migrations**
   ```bash
   bun run typeorm migration:generate
   bun run typeorm migration:run
   ```

## Contribution

### Workflow

1. **Fork** le projet
2. **Créer** une branche feature (`git checkout -b feature/amazing-feature`)
3. **Commit** vos changements (`git commit -m 'Add amazing feature'`)
4. **Push** sur la branche (`git push origin feature/amazing-feature`)
5. **Ouvrir** une Pull Request

### Standards de code

- TypeScript strict mode

### Architecture

- **Controllers** : Gestion des requêtes HTTP
- **Services** : Logique métier
- **Repositories** : Accès aux données
- **Middlewares** : Traitements transversaux
- **Entities** : Modèles de données

