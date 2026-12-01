import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AgentService } from '../../../../services/agentService/user-service';
import { Router, RouterLink } from '@angular/router';
import { Historique } from '../../../../models/historique';
import { HistoryService } from '../../../../services/history-service/history-service';
import { LoginService } from '../../../../services/loginService/login-service';

@Component({
  selector: 'app-agent-add',
  imports: [ReactiveFormsModule,RouterLink],
  templateUrl: './agent-add.html',
  styleUrl: './agent-add.css',
})
export class AgentAdd implements OnInit {
form!:FormGroup
msgErr:string=''
router:Router=inject(Router)
msgSuccess=""
auth:LoginService=inject(LoginService)
idAdmin=0
historyService:HistoryService=inject(HistoryService)
fb:FormBuilder=inject(FormBuilder)
agentService:AgentService=inject(AgentService)
ngOnInit(): void {
  this.idAdmin=this.auth.getUserId()

  this.form = this.fb.group({
  nom: ['', [Validators.required, Validators.minLength(2)]],
  prenom: ['', [Validators.required, Validators.minLength(2)]],
  cin: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/),Validators.maxLength(8)]],
  adresse: ['', [Validators.required, Validators.minLength(5)]],
  email: ['', [Validators.required, Validators.email]],
  numTel: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/),,Validators.maxLength(8)]],
  login: ['', [Validators.required, Validators.minLength(4)]],
  password: ['', [Validators.required, Validators.minLength(6)]],
  dateEmbauche:[new Date(),[Validators.required]]
});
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

 if (control.errors['pattern']) {
      return ' Ce change se compose de chiffres uniquement';
    }
  return 'Valeur invalide';
}
AgentAdd(){
let agent=this.form.value
this.agentService.addAgent(agent).subscribe({
next :(response)=>{
  this.msgSuccess=response.message
  const h:Historique={
  idUtilisateur:this.idAdmin,
  fonctionUser:"Admin",
  typeAction:"Création agent",
  description:` Création de l'agent ${agent.nom} ${agent.prenom} `
}
this.historyService.addAgent(h).subscribe();
  this.msgErr=""
  this.form.reset()
  setTimeout(() => {
    this.router.navigate(["/admin/userList"])
  },2000); 
},
error:(error)=>{
this.msgErr=error.error?.message ;
this.msgSuccess=""
}
})
}
}
