export interface Agent {
   idUtilisateur?: number;
  nom: string;
  prenom: string;
  fonction:string;
  email: string;
  login: string;
  cin: string;
  adresse?: string;
  numTel?: string;
  password: string;
  dateCreation: Date;
  idAgent: number;          // FK vers Utilisateur
  dateEmbauche?: Date;
  statutCompte: 'Actif' | 'Inactif' | 'actif' |'inactif';
  nombreDms?:number

}
export interface AgentAdd {
   idUtilisateur: number;
  nom: string;
  prenom: string;
  fonction:string;
  email: string;
  login: string;
  cin: string;
  adresse?: string;
  numTel?: string;
  password: string;
  dateCreation: Date;
  idAgent: number;          // FK vers Utilisateur
  dateEmbauche?: Date;
  statutCompte: 'Actif' | 'Inactif';
}
