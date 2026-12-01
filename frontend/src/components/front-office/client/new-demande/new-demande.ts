import { Component, inject, OnInit } from '@angular/core'
import { Champ } from '../../../../models/champ'
import { DocumentRequis } from '../../../../models/documentrequis'
import { FormBuilder, FormControl, FormGroup, FormsModule, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule, FormArray } from '@angular/forms';
import { TypeDemande } from '../../../../models/typedemande';
import { TypeDemandeService } from '../../../../services/typeDemande/type-demande-service';
import { ObjChampModele } from '../../../../models/obj-champ-modele';
import { DemandeService } from '../../../../services/demandeService/demande-service';
import { Router } from '@angular/router';
import { Historique } from '../../../../models/historique';
import { HistoryService } from '../../../../services/history-service/history-service';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-new-demande',
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './new-demande.html',
  styleUrl: './new-demande.css',
})
export class NewDemande implements OnInit {
typesActifs:TypeDemande[]=[]
desc=""
router:Router=inject(Router)
historyService:HistoryService=inject(HistoryService)
succesMsg:string=""
errmsg:string=""
idClient:number=0
auth:LoginService=inject(LoginService)
demandeService:DemandeService=inject(DemandeService)
typeService:TypeDemandeService=inject(TypeDemandeService)
idTypeSelected:number=0
champsDynamiques:ObjChampModele[]=[]
docsRequis:DocumentRequis[]=[]
form!:FormGroup
fb:FormBuilder=inject(FormBuilder)
description:string=""
ngOnInit(): void {
  this.idClient=this.auth.getUserId()
  this.typeService.getTypesActifs().subscribe(data=>this.typesActifs=data)
}
genererForm(){
  const controls:any={}
  this.typeService.getChampsByID(this.idTypeSelected).subscribe(
    data=>{this.champsDynamiques=data
      console.log(data)
    this.champsDynamiques.forEach(ch=>{
      const nomControl=`champ_${ch.idChamp}`
      const validators=[]
      if(ch.obligatoire)
        validators.push(Validators.required)
      if(ch.tailleMax)
        validators.push(Validators.maxLength(ch.tailleMax))
      if (ch.tailleMin)
      validators.push(Validators.minLength(ch.tailleMin))
    if(ch.typeHTML==='email')
          validators.push(Validators.email)
    controls[nomControl]=this.fb.control('',validators)
    })
   this.typeService.getDocsByID(this.idTypeSelected).subscribe(
    data=>{this.docsRequis=data
      this.docsRequis.forEach(d=>{
        const nomControl=`docRequis_${d.idDoc}`
        controls[nomControl]=this.fb.control(null,Validators.required)
      })
       controls['docsSuplementaires']=this.fb.array([]) 
       controls['description']=this.fb.control("")   
    this.form=this.fb.group(controls)
    } )
    })}
isChampInvalid(idChamp:number):boolean{
  const control=this.form.get(`champ_${idChamp}`)
  return !!(control && control.invalid && control.touched)
}


isDocRequisInvalid(idDoc:number):boolean{
  const control=this.form.get(`docRequis_${idDoc}`)
  return !!(control && control.invalid && control.touched)
}
msgErrorChamp(idChamp:number,champ:ObjChampModele):string{
  const control=this.form.get(`champ_${idChamp}`)
  if(!control || !control.errors)
    return ''
  if(control.errors['required'])
    return "Ce champ est obligatoire"
  if(control.errors['minlength'])
    return `Minimum ${champ.tailleMin} caractères`
  if(control.errors['maxlength'])
    return `Maximum ${champ.tailleMax} caractères`
  if (control.errors['email'])
    return "email invalide"
  return "Valeur invalide"
}
msgErrorDoc(idDoc:number):string{
  const control=this.form.get(`docRequis_${idDoc}`)
  if(!control || !control.errors)
    return ''
  if(control.errors['required'])
    return "Ce champ est obligatoire"
  return "Document invalide"
}
get docsSuplementaires(){
  return this.form.get("docsSuplementaires") as FormArray
}
onAddDocSup(){
  this.docsSuplementaires.push(this.fb.control(null))
}
soumettre(){
  //console.log(this.form.value)
  let formData=new FormData()
  formData.append('idClient', this.idClient.toString());
  formData.append('idTypeDemande', this.idTypeSelected.toString());
  formData.append('description', this.form.value.description || '');
const arrayValues=this.champsDynamiques.map(ch=>({
  idChamp: ch.idChamp,
  valeur:this.form.get(`champ_${ch.idChamp}`)?.value|| ""
}))
formData.append("valeurs",JSON.stringify(arrayValues))
this.docsRequis.forEach(d=>{
    const f:File=this.form.get(`docRequis_${d.idDoc}`)?.value;
    if (f) formData.append(`docRequis_${d.idDoc}`,f,f.name)
  })
 this.docsSuplementaires.controls.forEach((c,index)=> {
    const f: File = c.value;
    if (f) formData.append(`docSup_${index}`, f, f.name);
  });
  this.demandeService.addDemande(formData).subscribe(
    {
    next:(response)=>{
      this.succesMsg=response.message
      this.errmsg=""
        const h: Historique = {
        idUtilisateur: this.idClient, //client connecté
        typeAction: "Nouvelle demande",
        idDemande:response.idDemande,
        fonctionUser:"Client",
        description: `Soumission de la demande ${response.idDemande} de type ${this.idTypeSelected}`,
        dateAction: new Date()
      };

      this.historyService.addAgent(h).subscribe({
        error: () => console.log("Historique non enregistré")
      });
      this.form.reset()
           const fileInputs = document.querySelectorAll('input[type="file"]');
  fileInputs.forEach((input: any) => {
    input.value = '';
  });
      this.docsSuplementaires.clear()

      setTimeout(()=>{
        this.router.navigate(['/client/demandes'])
      },3000)
      
 
    },
    error :(error)=>{ // ✅ Récupérer l'objet error en paramètre
  console.error('Erreur serveur:', error); // ✅ Logger dans la console pour debug
  this.errmsg = error.error?.message || "Une erreur s'est produite lors de la soumission de la demande"
  this.succesMsg=""
}
  }
  )
}
onDocRequisChange(event: any, idDoc: number) {
  const file = event.target.files[0];
  const control = this.form.get(`docRequis_${idDoc}`)
  if (file && control) {
    control.setValue(file);
    control.markAsTouched(); // ✅ Ajouter ceci
    control.markAsDirty();   // ✅ Ajouter ceci aussi
  }
}

onDocSupChange(event: any, index: number) {
  const file = event.target.files[0];
  const control = this.docsSuplementaires.at(index)
  if (file && control) {
    control.setValue(file);
    control.markAsTouched(); // ✅ Ajouter ceci
  }
}

}