import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoginService } from '../../../services/loginService/login-service';
import { HistoryService } from '../../../services/history-service/history-service';
import { Router } from '@angular/router';
import { Historique } from '../../../models/historique';

@Component({
  selector: 'app-login-admin',
  imports: [ReactiveFormsModule],
  templateUrl: './login-admin.html',
  styleUrl: './login-admin.css',
})
export class LoginAdmin {
form!:FormGroup;
fb:FormBuilder=inject(FormBuilder)
authService:LoginService=inject(LoginService)
historyService:HistoryService=inject(HistoryService)
errmsg=""
router:Router=inject(Router)
ngOnInit() {
  this.form = this.fb.group({
    login: ['', Validators.required],
    password: ['', Validators.required],
    fonction :["agent",Validators.required]
  });
}
onSubmit() {
  if (this.form.invalid) return;

  const { login, password,fonction} = this.form.value;

  this.authService.loginStaff(login, password,fonction).subscribe({
    next: res =>{
    
       const user = { id: res.user.id, fonction:fonction };
      this.authService.login(user);
      console.log(user)
    
           const h: Historique = {
                    idUtilisateur: res.user.id , // client connecté
                    typeAction: "Connection",
                    fonctionUser:fonction,
                    description: `Connection de ${fonction}`,
                    dateAction: new Date()
                  }; 
                  this.historyService.addAgent(h).subscribe({
                    error: () => console.log("Historique non enregistré")
                  });
      this.router.navigate([fonction+'/dashboard'])

    },
    error: err => {
this.errmsg=err.error.message
    }
  });
}

}
