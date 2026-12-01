export interface Utilisateur {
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
  statutCompte?:string;
  dateActivation?:Date;

}
