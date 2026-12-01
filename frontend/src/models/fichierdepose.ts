export interface FichierDepose {
  idFichier: number;
  idDemande: number;
  idDocRequis?: number | null;
  estRequis: boolean;
  nomFichier: string;
  cheminFichier: string;
  extension?: string;
  dateDepot: Date;
}
