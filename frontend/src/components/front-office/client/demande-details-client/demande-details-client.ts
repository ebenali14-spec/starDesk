import { Component, inject, OnInit } from '@angular/core'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms"
import { DemandeService } from '../../../../services/demandeService/demande-service'
import { ObjChampModele } from '../../../../models/obj-champ-modele'
import { Historique } from '../../../../models/historique'
import { HistoryService } from '../../../../services/history-service/history-service'
import { Commentaire } from '../../../../models/commentaire'
import { CommentService } from '../../../../services/comment-service/comment-service'
import { DatePipe } from '@angular/common'
import { LoginService } from '../../../../services/loginService/login-service'

@Component({
  selector: 'app-demande-details-client',
  imports: [FormsModule, ReactiveFormsModule, RouterLink,DatePipe],
  templateUrl: './demande-details-client.html',
  styleUrl: './demande-details-client.css',
})
export class DemandeDetailsClient implements OnInit{
activatedRoute:ActivatedRoute=inject(ActivatedRoute)
fichiersExistants:any[]=[]
fichiers:any[]=[]
commentService:CommentService=inject(CommentService)
idDemande=this.activatedRoute.snapshot.params['id']
form!:FormGroup
historyService:HistoryService=inject(HistoryService)
addComment=false
comment:string=""
router:Router=inject(Router)
succesMsg:string=""
idClient=0
errmsgC=""
succesMsgC=""
errmsg:string=""
demande:any={}
docsRequis:any[]=[]
champsDynamiques:any[]=[]
dmService:DemandeService=inject(DemandeService)
fb:FormBuilder=inject(FormBuilder)
auth:LoginService=inject(LoginService)
ngOnInit(): void {
  this.idClient=this.auth.getUserId()
  this.dmService.getDmAllDetailsByID(this.idDemande).subscribe(data=>{
    this.demande=data
    this.fichiersExistants=data.fichiers
    console.log(data)
    this.genererForm()
    this.form.disable()
  })
}
genererForm(){
  const controls:any={}
  this.champsDynamiques=this.demande.champs
  this.fichiers=this.demande.fichiers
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
    controls[nomControl]=this.fb.control(ch.valeur,validators)
    })
   this.docsRequis=this.demande.documentsRequis
      this.docsRequis.forEach(d=>{
        const nomControl = `docRequis_${d.idDoc}`
        //verifier si le fichier existe
        const fichierExistant=this.fichiers.find(f=>f.idDocRequis===d.idDoc && f.estRequis)
        if(fichierExistant) //file existe
          controls[nomControl]=this.fb.control(null)
        else // file n'existe pas
        controls[nomControl]=this.fb.control(null,Validators.required)
       })
       controls['docsSuplementaires']=this.fb.array([]) 
       controls['description']=this.fb.control(this.demande.demande.description)   
    this.form=this.fb.group(controls)
   
    
    }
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
soumettre() {
  const formData = new FormData()

  formData.append('idDemande', this.idDemande.toString())

  formData.append('description', this.form.value.description || '')

  const arrayValues = this.champsDynamiques.map(ch => ({
    idChamp: ch.idChamp,
    valeur: this.form.get(`champ_${ch.idChamp}`)?.value || ""
  }))
  formData.append("valeurs", JSON.stringify(arrayValues))

  this.docsRequis.forEach(d => {
    const f: File = this.form.get(`docRequis_${d.idDoc}`)?.value
    if (f) {
      formData.append(`docRequis_${d.idDoc}`, f, f.name)
    }
  })

  this.docsSuplementaires.controls.forEach((c, index) => {
    const f: File = c.value
    if (f) {
      formData.append(`docSup_${index}`, f, f.name)
    }
  })

  const fichiersASupprimer = this.fichiersExistants
    .filter(f => f.aSupprimer)
    .map(f => f.idFichier)

  formData.append("fichiersASupprimer", JSON.stringify(fichiersASupprimer))

  this.fichiersExistants.forEach(f => {
    if (f.nouveauFichier) {
    
      formData.append(`remplacement_${f.idFichier}`, f.nouveauFichier, f.nouveauFichier.name)
    }
  })

  this.dmService.modifyDm(formData).subscribe({
    next: (res) => {
      this.succesMsg = res.message
      this.errmsg = ""
      const h: Historique = {
              idUtilisateur: this.idClient, 
              typeAction: "Modification demande",
              idDemande:this.idDemande,
              fonctionUser:"Client",
              description: `Modification de la demande${this.idDemande}`,
              dateAction: new Date()
            }
      
            this.historyService.addAgent(h).subscribe({
              error: () => console.log("Historique non enregistré")
            })
      setTimeout(() => {
        this.router.navigate(['/client/demandes'])
      }, 2000)
    },
    error: (err) => {
      console.error(err)
      this.errmsg = err.error?.message || "Erreur lors de la modification"
      this.succesMsg = ""
    }
  })
}


onDocRequisChange(event: any, idDoc: number) {
  const file = event.target.files[0]
  const control = this.form.get(`docRequis_${idDoc}`)
  if (file && control) {
    control.setValue(file)
    control.markAsTouched() 
    control.markAsDirty()   
  }
}

onDocSupChange(event: any, index: number) {
  const file = event.target.files[0]
  const control = this.docsSuplementaires.at(index)
  if (file && control) {
    control.setValue(file)
    control.markAsTouched() 
  }
}
 onRemplacerFichier(f:any){
  f.enRemplacement = true
  alert("Cliquez sur le bouton Sauvegarder pour confirmer le remplacement du fichier.")
 }   
 onSupprimerFichier(f:any){
  f.aSupprimer = true
  //this.fichiersExistants=this.fichiersExistants.filter(file=>file!==f) }
  alert("cliquez soumettre pour confirmer votre suppression")
 }
 onNouveauFichierPourRemplacement(event: any, f: any) {
  const file = event.target.files[0]
  if (file) {
    f.nouveauFichier = file
    f.nomFichier=file.name
    f.enRemplacement=false   // we keep le new fichier
  }
}
onDownLoad(f:any){
const url = 'http://localhost:3001/' + f.cheminFichier.slice(f.cheminFichier.lastIndexOf('\\') + 1)
window.open(url,'_blank')

}
delete(){
this.dmService.deleteDm(this.idDemande).subscribe({
  next: (res) => {
      this.succesMsg = res.message
      this.errmsg = ""
      const h: Historique = {
              idUtilisateur: this.idClient, // client connecté
              typeAction: "Supression demande",
              idDemande:this.idDemande,
              fonctionUser:"Client",
              description: `Suppression la demande${this.idDemande}`,
              dateAction: new Date()
            }
      
            this.historyService.addAgent(h).subscribe({
              error: () => console.log("Historique non enregistré")
            })
      setTimeout(() => {
        this.router.navigate(['/client/demandes'])
      }, 2000)
    },
    error: (err) => {
      console.error(err)
      this.errmsg = err.error?.message || "Erreur lors de la modification"
      this.succesMsg = ""
    } 
})
}
modify(){
this.form.enable()
}
activer(){
return !(["Soumise",'En attente de documents','En attente de correction'].includes(this.demande.demande.statut))

}
onAddComment(){
let c:Commentaire={
  idDemande:this.demande.demande.idDemande,
  idAuteur:this.idClient,
  contenu:this.comment,
  visibleClient: true,
  visibleAgent: true,
  visibleAdmin:true
}
     this.succesMsgC = ""
      
this.commentService.addComment(c).subscribe({
  next: (res) => {
  
         this.succesMsgC = res.message
          this.addComment = false
          this.demande.commentaires.unshift(res.commentaire)
         this.errmsgC = ""
         let desc=(this.demande.demande.statut=='Approuvée')?"l'Approbation":"Le Refus"
         const h: Historique = {
                 idUtilisateur: this.idClient, // client connecté
                 typeAction: "Ajout commentaire",
                 fonctionUser:"Client",
                 description: `Ajout de commentaire jutifiant ${desc} de la demande ${this.demande.demande.idDemande}`,
                 dateAction: new Date()
               }
               console.log(this.succesMsgC)
         
               this.historyService.addAgent(h).subscribe({
                 error: () => console.log("Historique non enregistré")
               })
      
       },
       error: (err) => {
         console.error(err)
         this.errmsgC = err.error?.message || "Erreur lors de la modification"
         this.succesMsgC = ""
       }  
})
}
}
