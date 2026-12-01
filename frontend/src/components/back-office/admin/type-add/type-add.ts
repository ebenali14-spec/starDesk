import { Component, inject, isDevMode, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModeleChamp } from '../../../../models/modelechamp';
import { Champ } from '../../../../models/champ';
import { DocumentRequis } from '../../../../models/documentrequis';
import { TypeDemandeAdd } from '../../../../models/typedemande';
import { TypeDemandeService } from '../../../../services/typeDemande/type-demande-service';
import { Router, RouterLink } from '@angular/router';
import { Historique } from '../../../../models/historique';
import { HistoryService } from '../../../../services/history-service/history-service';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-type-add',
  imports: [ReactiveFormsModule,RouterLink],
  templateUrl: './type-add.html',
  styleUrl: './type-add.css',
})
export class TypeAdd implements OnInit {
succesMsg:string=''
historyService:HistoryService=inject(HistoryService)
idAdmin=0;
auth:LoginService=inject(LoginService)
errmsg:string=''
typeForm!:FormGroup;
fb:FormBuilder=inject(FormBuilder)
typeService:TypeDemandeService=inject(TypeDemandeService)
modeles:ModeleChamp[]=[]
router:Router=inject(Router)
ngOnInit(): void {
  this.idAdmin=this.auth.getUserId()
  this.typeService.getModeles().subscribe(data=>{this.modeles=data})
this.typeForm=this.fb.group({
  nomType:["",[Validators.required,Validators.minLength(5),Validators.maxLength(40),Validators.pattern("^[A-Z].*$")]],
  description:["",[Validators.required,Validators.minLength(10)]],
  champs:this.fb.array([]),
  documentsRequis:this.fb.array([])
})
}
public get champs(){
  return this.typeForm.get("champs") as FormArray
}
public get documentsRequis(){
  return this.typeForm.get("documentsRequis") as FormArray
}

AjouterChamp(){
this.champs.push(this.fb.group({
  idModele:["",Validators.required],
  description:["",[Validators.minLength(10)]],
  obligatoire:[false,Validators.required],
  ordre:[0,Validators.max(this.champs.length+1)]
}))
}
AjouterDocRequis(){
this.documentsRequis.push(this.fb.group({
  nomDoc:["",[Validators.required,Validators.minLength(5),Validators.maxLength(40),Validators.pattern("^[A-Z].*$")]],
  ordre:["",[Validators.max(this.documentsRequis.length+1)]]
}))
}
soumettre(){
  const typeDm:TypeDemandeAdd={
    nomType:this.typeForm.value.nomType,
    description:this.typeForm.value.description,
    champs:this.typeForm.value.champs,
    documentsRequis:this.typeForm.value.documentsRequis
  }
  this.typeService.addType(typeDm).subscribe({
    next:(response)=>{
      this.succesMsg=response.message
      this.errmsg=""
      console.log(this.typeForm.value.nomType
        
      )
      const h: Historique = {
              idUtilisateur: this.idAdmin, // admin connecté
              typeAction: "Ajout type",
              fonctionUser:"Admin",
              description: `Ajout du type ${this.typeForm.value.nomType}`,
              dateAction: new Date()
            };
      
            this.historyService.addAgent(h).subscribe({
              error: () => console.log("Historique non enregistré")
            });
      this.typeForm.reset()
      this.champs.clear()
      this.documentsRequis.clear()
      
      setTimeout(()=>{
        this.router.navigate(['/admin/typesList'])
      },3000)
        
    },
    error :()=>{
      this.errmsg=" Une erreur se produit lors de la création du type de demande"
      this.succesMsg=""
    }
  })
}
champInvalide(control: any): boolean {
  return !!(control && control.invalid && control.touched);
}
messageErreur(control: any): string {
  if (!control || !control.errors || !control.touched) return '';

  if (control.errors['required'])
    return 'Ce champ est obligatoire';

  if (control.errors['minlength'])
    return `Minimum ${control.errors['minlength'].requiredLength} caractères`;

  if (control.errors['maxlength'])
    return `Maximum ${control.errors['maxlength'].requiredLength} caractères`;

  if (control.errors['min'])
    return `Valeur minimale : ${control.errors['min'].min}`;

  if (control.errors['max'])
    return `Valeur maximale : ${control.errors['max'].max}`;

  if (control.errors['pattern'])
    return ' Ce Champ commence par une majuscule';

  return '';
}


}