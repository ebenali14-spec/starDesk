export interface ObjChampModele {
  idChamp: number;
  idTypeDemande: number;
  idModele: number;
  description: string;
  ordre: number;
  obligatoire: boolean | number; // Accepte les deux formats (true/false ou 1/0)
  nomModele: string;
  typeHTML: string; // 'text', 'email', 'select', 'checkbox', etc.
  placeholder?: string ;
  tailleMin?: number ;
  tailleMax?: number ;
  valeurParDefaut?: string ;
}
