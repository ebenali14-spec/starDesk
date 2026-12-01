export interface Demande {
  idDemande: number;
  idClient: number;
  idTypeDemande: number;
  statut:
    | 'Soumise'
    | 'En cours de traitement'
    | 'En attente de documents'| 'En attente de correction'
    | 'Traitée - En attente d\'approbation'
    | 'Approuvée'
    | 'Refusée';
  description?: string;
  dateCreation: Date;
  nomType?:string;
  idAgent:number
}
