import { Routes } from '@angular/router';
import { HomeContent } from '../components/publicPage/home-content/home-content';
import { LoginClient } from '../components/front-office/client/login-client/login-client';
import { SignIn } from '../components/front-office/visiteur/sign-in/sign-in';
import { LoginAdmin } from '../components/back-office/login-admin/login-admin';
import { Error } from '../components/communs/error/error';
import { ClientLayout } from '../components/front-office/client/client-layout/client-layout';
import { DashboardClient } from '../components/front-office/client/dashboard-client/dashboard-client';
import { NewDemande } from '../components/front-office/client/new-demande/new-demande';
import { DemandeListClient } from '../components/front-office/client/demande-list-client/demande-list-client';
import { DemandeDetailsClient } from '../components/front-office/client/demande-details-client/demande-details-client';
import { ListeDemandesAgent } from '../components/back-office/agent/liste-demandes-agent/liste-demandes-agent';
import { DashboardAgent } from '../components/back-office/agent/dashboard-agent/dashboard-agent';
import { DemandeDetailsAgent } from '../components/back-office/agent/demande-details-agent/demande-details-agent';
import { AgentLayout } from '../components/back-office/agent/agent-layout/agent-layout';
import { AdminLayout } from '../components/back-office/admin/admin-layout/admin-layout';
import { DashboardAdmin } from '../components/back-office/admin/dashboard-admin/dashboard-admin';
import { ListeDemandesAdmin } from '../components/back-office/admin/liste-demandes-admin/liste-demandes-admin';
import { DemandeDetailsAdmin } from '../components/back-office/admin/demande-details-admin/demande-details-admin';
import { ListAgents } from '../components/back-office/admin/list-agents/list-agents';
import { AgentDetails } from '../components/back-office/admin/agent-details/agent-details';
import { AgentAdd } from '../components/back-office/admin/agent-add/agent-add';
import { TypesList } from '../components/back-office/admin/types-list/types-list';
import { TypeDetails } from '../components/back-office/admin/type-details/type-details';
import { TypeAdd } from '../components/back-office/admin/type-add/type-add';
import { Aboutus } from '../components/communs/aboutus/aboutus';
import { Gestionprofil } from '../components/communs/gestionprofil/gestionprofil';
import { Infos } from '../components/communs/infos/infos';
import { Password } from '../components/communs/password/password';
import { authGuard } from '../models/auth-guard';
import { HistoryList } from '../components/communs/history-list/history-list';
export const routes: Routes = [
    //acceuil
    { path:'home',title:"Acceuil", component: HomeContent},
    { path:'aboutus',title:"A propos", component: Aboutus},


    {path :'signIn',title:"Inscription",component:SignIn},
    {path :'loginClient',title:"Connexion Client",component:LoginClient},
    {path :"loginAdmin",title:"Connexion Admin",component:LoginAdmin},
    //client
    {path:'client',component:ClientLayout,children : [
        {path:'dashboard',title:"Dashboard client",component:DashboardClient},
        {path:'newDemande',title:" Nouvelle demande",component:NewDemande},
        {path:'demandes',title:" La liste de vos demandes",component:DemandeListClient},
        {path:'settings',title:" Gestion profil",component:Gestionprofil,children:[
            {path:"infos",component:Infos},
            {path:'password',component:Password},{path:"history",title:"Historique",component:HistoryList},
            {path:"",redirectTo:"infos",pathMatch:"full"}
        ]},
        {path:'',title:"Dashboard client",component:DashboardClient},
        {path:'demandes/:id',title:"Détails d'une demande",component:DemandeDetailsClient},
        {path:'',redirectTo:'dashboard',pathMatch:'full'}  
    ],canActivate:[authGuard]},
    //agent
    {path:'agent',component:AgentLayout,children:[
        {path:'dashboard',title:"Dashboard agent",component:DashboardAgent},
        {path:'settings',title:" Gestion profil",component:Gestionprofil,children:[
            {path:"infos",component:Infos},
            {path:'password',component:Password},{path:"history",title:"Historique",component:HistoryList},
            {path:"",redirectTo:"infos",pathMatch:"full"}
        ]},
        {path:'demandes',title:"Les demandes afféctéees",component:ListeDemandesAgent},
        {path:'demandes/:id',title:"Détails d'une demande",component:DemandeDetailsAgent},
        {path:'',redirectTo:'dashboard',pathMatch:'full'},
    ],canActivate:[authGuard]},
      

    //admin
    {path:"admin",component:AdminLayout,children: [
        {path:'dashboard',title:"Dashboard admin",component:DashboardAdmin},
        {path:'settings',title:" Gestion profil",component:Gestionprofil,children:[
            {path:"infos",component:Infos},
            {path:'password',component:Password},{path:"history",title:"Historique",component:HistoryList},
            {path:"",redirectTo:"infos",pathMatch:"full"}

        ]},
        {path:'demandes',title:"toutes les demandes",component:ListeDemandesAdmin},
        {path:'demandes/:id',title:"Détails d'une demande",component:DemandeDetailsAdmin},
        {path:"userList",title:"Liste des agents",component:ListAgents},
        {path:'userList/:id/:fonction',title:"details d'un agent",component:AgentDetails},
        {path:'agentAdd',title:"Ajouter un agent",component:AgentAdd},
        {path:"typesList",title:"liste des types",component:TypesList},
        {path:"typesList/:id",title:"Détails d'un type",component:TypeDetails},
        {path:'typeAdd',title:"Ajouter un type de demandes",component:TypeAdd},
        {path:'',redirectTo:'dashboard',pathMatch:'full'},
    ],canActivate:[authGuard]},

    {path :"",redirectTo:"home",pathMatch:"full"},
    {path:"**",title :"Erreur 404",component:Error}
    


];
