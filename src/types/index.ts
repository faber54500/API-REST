import dotenv from 'dotenv';
dotenv.config();

// Définition du type UserPayload pour JWT
export interface UserPayload {
  userId: number;
  email: string;
  username?: string; // Ajout du username pour identifier user1, user2, etc.
  role: 'user' | 'admin';
  [key: string]: any; // Pour permettre d'autres champs éventuels
}