// controllers/AthleteController.ts

// Importe le type Context de Hono pour gérer les requêtes et réponses HTTP.
import type { Context } from 'hono';
// Importe le DataSource de TypeORM pour interagir avec la base de données.
import { AppDataSource } from '../config/database'; // Assurez-vous que ce chemin est correct
// Importe l'entité Athlete.
import { Athlete } from '../entities/Athlete';

/**
 * AthleteController contient la logique métier pour les requêtes HTTP
 * liées aux athlètes.
 * Dans une application complète, il déléguerait les appels à un service (AthleteService)
 * qui lui-même utiliserait un dépôt (AthleteRepository) pour interagir avec la DB.
 * Pour cette PoC, nous interfaçons directement avec le dépôt TypeORM.
 */
export class AthleteController {
  // Récupère le dépôt (repository) TypeORM pour l'entité Athlete.
  private athleteRepository = AppDataSource.getRepository(Athlete);

  /**
   * Méthode publique pour récupérer tous les athlètes.
   * Accessible aux utilisateurs anonymes.
   * @param c Le contexte Hono (requête, réponse, etc.).
   * @returns Une réponse JSON contenant la liste des athlètes.
   */
  public async getAllAthletes(c: Context) {
    try {
      // Récupère tous les athlètes de la base de données.
      const athletes = await this.athleteRepository.find();
      // Retourne une réponse avec le statut 200 OK et les données.
      return c.json(athletes, 200);
    } catch (error) {
      // Gère les erreurs et retourne une réponse 500 Internal Server Error.
      console.error('Erreur lors de la récupération des athlètes:', error);
      return c.json({ message: 'Erreur interne du serveur lors de la récupération des athlètes.' }, 500);
    }
  }

  /**
   * Méthode publique pour récupérer un athlète par son ID.
   * Accessible aux utilisateurs anonymes.
   * @param c Le contexte Hono. L'ID de l'athlète est attendu dans les paramètres de l'URL.
   * @returns Une réponse JSON contenant l'athlète trouvé ou un message d'erreur.
   */
  public async getAthleteById(c: Context) {
    try {
      // Récupère l'ID depuis les paramètres de l'URL et le convertit en nombre.
      const id = parseInt(c.req.param('id'));
      if (isNaN(id)) {
        // Retourne une erreur 400 Bad Request si l'ID n'est pas valide.
        return c.json({ message: 'ID d\'athlète invalide.' }, 400);
      }

      // Cherche un athlète par son ID.
      const athlete = await this.athleteRepository.findOne({ where: { id } });

      if (!athlete) {
        // Retourne une erreur 404 Not Found si l'athlète n'est pas trouvé.
        return c.json({ message: `Athlète avec l'ID ${id} non trouvé.` }, 404);
      }

      // Retourne l'athlète trouvé.
      return c.json(athlete, 200);
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'athlète par ID:', error);
      return c.json({ message: 'Erreur interne du serveur lors de la récupération de l\'athlète.' }, 500);
    }
  }

  /**
   * Méthode privée pour créer un nouvel athlète.
   * Nécessite une authentification (utilisateur authentifié) et le rôle admin.
   * @param c Le contexte Hono. Le corps de la requête doit contenir les données de l'athlète.
   * @returns Une réponse JSON confirmant la création de l'athlète.
   */
  public async createAthlete(c: Context) {
    // Vérification d'authentification et d'autorisation ici.
    // Vérifie que l'utilisateur est un administrateur
    const userRole = c.get('userRole');
    if (!userRole || userRole !== 'admin') {
      return c.json({ 
        message: 'Accès interdit: Seuls les administrateurs peuvent créer des athlètes.' 
      }, 403);
    }

    try {
      // Parse le corps de la requête pour obtenir les données de l'athlète.
      // Un middleware de validation (ex: Zod) serait utilisé ici pour valider le schéma des données.
      const newAthleteData = await c.req.json();

      // Crée une nouvelle instance d'Athlete avec les données reçues.
      const newAthlete = this.athleteRepository.create(newAthleteData);
      // Sauvegarde le nouvel athlète dans la base de données.
      await this.athleteRepository.save(newAthlete);

      // Retourne une réponse 201 Created avec le nouvel athlète.
      return c.json(newAthlete, 201);
    } catch (error) {
      console.error('Erreur lors de la création d\'un athlète:', error);
      // Gère les erreurs de validation ou de base de données.
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      return c.json({ message: 'Erreur interne du serveur lors de la création de l\'athlète.', error: errorMessage }, 500);
    }
  }

  /**
   * Méthode privée pour mettre à jour un athlète existant.
   * Nécessite une authentification (utilisateur authentifié) et le rôle admin.
   * @param c Le contexte Hono. L'ID de l'athlète est dans les paramètres, les données dans le corps.
   * @returns Une réponse JSON confirmant la mise à jour ou un message d'erreur.
   */
  public async updateAthlete(c: Context) {
    // Vérification d'authentification et d'autorisation ici.
    // Vérifie que l'utilisateur est un administrateur
    const userRole = c.get('userRole');
    if (!userRole || userRole !== 'admin') {
      return c.json({ 
        message: 'Accès interdit: Seuls les administrateurs peuvent modifier des athlètes.' 
      }, 403);
    }

    try {
      const id = parseInt(c.req.param('id'));
      if (isNaN(id)) {
        return c.json({ message: 'ID d\'athlète invalide.' }, 400);
      }

      // Récupère les données de mise à jour du corps de la requête.
      const updatedData = await c.req.json();

      // Cherche l'athlète à mettre à jour.
      const athlete = await this.athleteRepository.findOne({ where: { id } });

      if (!athlete) {
        return c.json({ message: `Athlète avec l'ID ${id} non trouvé.` }, 404);
      }

      // Fusionne les données existantes avec les nouvelles données.
      this.athleteRepository.merge(athlete, updatedData);
      // Sauvegarde les modifications.
      const result = await this.athleteRepository.save(athlete);

      // Retourne l'athlète mis à jour.
      return c.json(result, 200);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'athlète:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      return c.json({ message: 'Erreur interne du serveur lors de la mise à jour de l\'athlète.', error: errorMessage }, 500);
    }
  }

  /**
   * Méthode privée pour supprimer un athlète.
   * Nécessite une authentification (utilisateur authentifié) et le rôle admin.
   * @param c Le contexte Hono. L'ID de l'athlète est attendu dans les paramètres de l'URL.
   * @returns Une réponse JSON confirmant la suppression ou un message d'erreur.
   */
  public async deleteAthlete(c: Context) {
    // Vérification d'authentification et d'autorisation ici.
    // Vérifie que l'utilisateur est un administrateur
    const userRole = c.get('userRole');
    if (!userRole || userRole !== 'admin') {
      return c.json({ 
        message: 'Accès interdit: Seuls les administrateurs peuvent supprimer des athlètes.' 
      }, 403);
    }

    try {
      const id = parseInt(c.req.param('id'));
      if (isNaN(id)) {
        return c.json({ message: 'ID d\'athlète invalide.' }, 400);
      }

      // Cherche l'athlète à supprimer.
      const athlete = await this.athleteRepository.findOne({ where: { id } });

      if (!athlete) {
        return c.json({ message: `Athlète avec l'ID ${id} non trouvé.` }, 404);
      }

      // Supprime l'athlète.
      await this.athleteRepository.remove(athlete);

      // Retourne une réponse 200 avec un message de confirmation.
      return c.json({ message: 'Athlète supprimé avec succès.' }, 200);
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'athlète:', error);
      return c.json({ message: 'Erreur interne du serveur lors de la suppression de l\'athlète.' }, 500);
    }
  }

  /**
   * Méthode publique pour récupérer les athlètes filtrés par genre.
   * Accessible aux utilisateurs anonymes.
   * Accepte uniquement les valeurs 'M' ou 'F' pour le paramètre gender.
   * @param c Le contexte Hono. Le paramètre gender est attendu dans la query string.
   * @returns Une réponse JSON contenant la liste des athlètes filtrés par genre.
   */
  public async getAthletesByGender(c: Context) {
    try {
      // Récupère le paramètre gender depuis la query string
      const gender = c.req.query('gender');

      // Valide que le paramètre gender est fourni
      if (!gender) {
        return c.json({ message: 'Le paramètre gender est requis.' }, 400);
      }

      // Filtre strictement sur les valeurs 'M' ou 'F'
      if (gender !== 'M' && gender !== 'F') {
        return c.json({ 
          message: 'Le paramètre gender doit être "M" ou "F".' 
        }, 400);
      }

      // Récupère les athlètes filtrés par genre
      const athletes = await this.athleteRepository.find({
        where: { Gender: gender }
      });

      // Retourne la liste des athlètes filtrés
      return c.json(athletes, 200);
    } catch (error) {
      console.error('Erreur lors de la récupération des athlètes par genre:', error);
      return c.json({ 
        message: 'Erreur interne du serveur lors de la récupération des athlètes par genre.' 
      }, 500);
    }
  }

  /**
   * Méthode publique pour récupérer tous les athlètes ordonnés par âge décroissant.
   * Accessible aux utilisateurs anonymes.
   * @param c Le contexte Hono (requête, réponse, etc.).
   * @returns Une réponse JSON contenant la liste des athlètes ordonnés par âge décroissant.
   */
  public async getAthletesByAgeDesc(c: Context) {
    try {
      // Récupère tous les athlètes ordonnés par âge décroissant
      const athletes = await this.athleteRepository.find({
        order: {
          Age: 'DESC'
        }
      });
      
      // Retourne une réponse avec le statut 200 OK et les données ordonnées
      return c.json(athletes, 200);
    } catch (error) {
      // Gère les erreurs et retourne une réponse 500 Internal Server Error
      console.error('Erreur lors de la récupération des athlètes ordonnés par âge:', error);
      return c.json({ 
        message: 'Erreur interne du serveur lors de la récupération des athlètes ordonnés par âge.' 
      }, 500);
    }
  }

  /**
   * Méthode publique pour récupérer tous les athlètes ordonnés par âge (ascendant ou descendant).
   * Accessible aux utilisateurs anonymes.
   * @param c Le contexte Hono. Le paramètre order est attendu dans la query string (asc ou desc).
   * @returns Une réponse JSON contenant la liste des athlètes ordonnés par âge.
   */
  public async getAthletesSortedByAge(c: Context) {
    try {
      // Récupère le paramètre order depuis la query string
      const order = c.req.query('order') || 'desc';

      // Valide que le paramètre order est correct
      if (order !== 'asc' && order !== 'desc') {
        return c.json({ 
          message: 'Le paramètre order doit être "asc" ou "desc".' 
        }, 400);
      }

      // Récupère tous les athlètes ordonnés par âge selon le paramètre
      const athletes = await this.athleteRepository.find({
        order: {
          Age: order.toUpperCase() as 'ASC' | 'DESC'
        }
      });
      
      // Retourne une réponse avec le statut 200 OK et les données ordonnées
      return c.json(athletes, 200);
    } catch (error) {
      // Gère les erreurs et retourne une réponse 500 Internal Server Error
      console.error('Erreur lors de la récupération des athlètes ordonnés par âge:', error);
      return c.json({ 
        message: 'Erreur interne du serveur lors de la récupération des athlètes ordonnés par âge.' 
      }, 500);
    }
  }

  /**
   * Méthode privée pour récupérer les athlètes filtrés selon l'utilisateur connecté.
   * user1 ne voit que les athlètes avec des IDs impairs.
   * user2 ne voit que les athlètes avec des IDs pairs.
   * Nécessite une authentification.
   * @param c Le contexte Hono avec les informations de l'utilisateur.
   * @returns Une réponse JSON contenant la liste des athlètes filtrés selon l'utilisateur.
   */
  public async getAthletesByUserAccess(c: Context) {
    try {
      // Récupère les informations de l'utilisateur depuis le contexte (ajoutées par authMiddleware)
      const user = c.get('user');
      
      if (!user) {
        return c.json({ 
          message: 'Accès non autorisé: Utilisateur non authentifié.' 
        }, 401);
      }

      // Récupère l'ID utilisateur du paramètre URL si disponible
      const userIdParam = c.req.param('id');
      
      // Si un ID utilisateur est fourni dans l'URL, vérifie qu'il correspond à l'utilisateur connecté
      if (userIdParam && parseInt(userIdParam) !== user.userId) {
        return c.json({ 
          message: 'Accès interdit: Vous ne pouvez accéder qu\'à vos propres données.' 
        }, 403);
      }

      // Récupère tous les athlètes
      const allAthletes = await this.athleteRepository.find({
        order: {
          id: 'ASC' // Ordre par ID pour faciliter le debug
        }
      });

      let filteredAthletes;

      // Filtre selon l'utilisateur (basé sur l'email ou l'ID utilisateur)
      if (user.email === 'user1@email.com' || user.userId === 1) {
        // user1 ne voit que les IDs impairs
        filteredAthletes = allAthletes.filter(athlete => athlete.id % 2 !== 0);
      } else if (user.email === 'user2@email.com' || user.userId === 2) {
        // user2 ne voit que les IDs pairs
        filteredAthletes = allAthletes.filter(athlete => athlete.id % 2 === 0);
      } else {
        // Autres utilisateurs voient tous les athlètes (ou selon votre logique métier)
        filteredAthletes = allAthletes;
      }

      // Retourne la liste filtrée
      return c.json({
        user: user.email || `user_${user.userId}`,
        userId: user.userId,
        totalAthletes: allAthletes.length,
        visibleAthletes: filteredAthletes.length,
        filterType: user.userId === 1 ? 'IDs impairs seulement' : user.userId === 2 ? 'IDs pairs seulement' : 'Tous les athlètes',
        athletes: filteredAthletes
      }, 200);
      
    } catch (error) {
      console.error('Erreur lors de la récupération des athlètes filtrés par utilisateur:', error);
      return c.json({ 
        message: 'Erreur interne du serveur lors de la récupération des athlètes filtrés.' 
      }, 500);
    }
  }
}