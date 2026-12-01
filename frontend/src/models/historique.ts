export interface Historique {
  idHistorique?: number;
  idDemande?: number;
  fonctionUser:string;
  idUtilisateur: number;
  dateAction?: Date;
  typeAction: string;
  description?: string;
}
