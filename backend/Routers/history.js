const express = require("express");
const router = express.Router();
const errorHandler = require("../errosHandler.js");


router.post("/",(req,res)=>{
        req.getConnection((err,cnx)=>{
            if(err) return errorHandler.handleConnectionError(err,res)
        const{idDemande, idUtilisateur, dateAction, typeAction, description,fonctionUser}=req.body
    cnx.query(" insert into historique (idDemande, idUtilisateur, dateAction, typeAction, description,fonctionUser) values (?, ?, ?, ?, ?,?)",[idDemande, idUtilisateur, dateAction, typeAction, description,fonctionUser],(err,result)=>{
        if(err)
            return errorHandler.handleQueryError(err,res)
        res.status(201).json({ message: "Historique ajouté" });
    })
    })                
})
module.exports=router