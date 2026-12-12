export interface UtilisateurConnecte {
  id: string;
  email: string | null;
  nomComplet: string | null;
  matricule: string | null;
  etablissementId: string | null;
  roles: string[];
  estSuperAdmin: boolean;
}

export interface LoginRequest {
  identifiant: string;
  motDePasse: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  utilisateur: UtilisateurConnecte;
}

export interface ChangerMotDePasseRequest {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

export interface SessionUtilisateur {
  accessToken: string;
  expiresAt: string;
  utilisateur: UtilisateurConnecte;
}
