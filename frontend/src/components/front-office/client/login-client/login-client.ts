import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from "@angular/router";
import { LoginService } from '../../../../services/loginService/login-service';
import { Historique } from '../../../../models/historique';
import { HistoryService } from '../../../../services/history-service/history-service';

@Component({
  selector: 'app-login-client',
  imports: [RouterLink,ReactiveFormsModule],
  templateUrl: './login-client.html',
  styleUrl: './login-client.css',
})
export class LoginClient implements OnInit {
form!:FormGroup;
fb:FormBuilder=inject(FormBuilder)
authService:LoginService=inject(LoginService)
historyService:HistoryService=inject(HistoryService)
errmsg=""
router:Router=inject(Router)
ngOnInit() {
  this.form = this.fb.group({
    login: ['', Validators.required],
    password: ['', Validators.required]
  });
}
onSubmit() {
  if (this.form.invalid) return;

  const { login, password } = this.form.value;

   this.authService.loginClient(login, password).subscribe({
    next: res =>{
      console.log(res)
      const user = { id: res.user.id, fonction: 'client' };
      this.authService.login(user);
      console.log(res.user)
           const h: Historique = {
                    idUtilisateur: res.user.id , // client connecté
                    typeAction: "Connection",
                    fonctionUser:"Client",
                    description: `Connection du client`,
                    dateAction: new Date()
                  }
               this.historyService.addAgent(h).subscribe({
                    error: () => console.log("Historique non enregistré")
                  });
                  
this.router.navigate(['client/dashboard']);
    },
    error: err => {
this.errmsg=err.error.message
    }
  });
}

}
