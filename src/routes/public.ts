// routes/public.ts

// Importe la classe Hono pour créer un routeur.
import { Hono } from 'hono';
// Importe le contrôleur d'athlètes.
import { AthleteController } from '../controllers/AthleteController';
// Importe le DataSource TypeORM pour initialiser les dépendances (dépôts, services).
import { AppDataSource } from '../config/database';
// Importe le dépôt d'athlètes.
import { AthleteRepository } from '../repositories/AthleteRepository';
// Importe le service d'athlètes.
import { AthleteService } from '../services/AthleteService';
// Importe l'entité Athlete. <-- LIGNE AJOUTÉE
import { Athlete } from '../entities/Athlete'; // <-- LIGNE AJOUTÉE
// Importe le middleware de clé d'API
import { apiKeyMiddleware } from '../middlewares/apiKeyMiddleware';

// Crée une nouvelle instance de routeur Hono.
const publicRoutes = new Hono();

// Initialise le dépôt et le service d'athlètes.
// C'est un exemple simple d'injection de dépendances.
const athleteRepository = new AthleteRepository(AppDataSource.getRepository(Athlete));
const athleteService = new AthleteService(athleteRepository);
const athleteController = new AthleteController(); // Le contrôleur utilise directement le repository

/**
 * Routes Publiques : Accessibles sans aucune authentification.
 * Ces routes sont généralement en lecture seule (GET).
 */

// Route pour récupérer tous les athlètes.
// Le .bind(athleteController) est important pour s'assurer que 'this' dans la méthode du contrôleur
// se réfère correctement à l'instance du contrôleur.
publicRoutes.get('/athletes', athleteController.getAllAthletes.bind(athleteController));

// Route alternative pour /athletes/ (avec slash final)
publicRoutes.get('/athletes/', athleteController.getAllAthletes.bind(athleteController));

// Route pour récupérer les athlètes filtrés par genre (M ou F uniquement).
// IMPORTANT: Cette route doit être définie AVANT la route /athletes/:id pour éviter les conflits
publicRoutes.get('/athletes/filter/gender', athleteController.getAthletesByGender.bind(athleteController));

// Route pour récupérer les athlètes ordonnés par âge décroissant.
// IMPORTANT: Cette route doit être définie AVANT la route /athletes/:id pour éviter les conflits
publicRoutes.get('/athletes/order/age-desc', athleteController.getAthletesByAgeDesc.bind(athleteController));

// Route pour récupérer les athlètes ordonnés par âge (avec paramètre order).
// IMPORTANT: Cette route doit être définie AVANT la route /athletes/:id pour éviter les conflits
publicRoutes.get('/athletes/sorted/age', athleteController.getAthletesSortedByAge.bind(athleteController));

// Route pour récupérer un athlète par son ID (protégée par clé d'API).
publicRoutes.get('/athletes/:id', apiKeyMiddleware, athleteController.getAthleteById.bind(athleteController));

// Exporte le routeur public pour être utilisé dans app.ts.
export { publicRoutes };
