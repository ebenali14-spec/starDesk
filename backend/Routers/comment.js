const express = require("express");
const router = express.Router();
const errorHandler = require("../errosHandler.js");
router.post("/",(req,res)=>{
    req.getConnection((err, cnx) => {
        if (err) return errorHandler.handleConnectionError(err, res);
        const{idDemande,idAuteur,contenu,visibleClient,visibleAgent,visibleAdmin}=req.body 
    cnx.query('insert into commentaire (idDemande,idAuteur,contenu,visibleClient,visibleAgent,visibleAdmin) values (?,?,?,?,?,?)',[idDemande,idAuteur,contenu,visibleClient,visibleAgent,visibleAdmin],(err,result)=>{
        if(err)  return res.status(500).json({ message: "Erreur lors de l'ajout du commentaire",comment:req.body});
        if (!contenu || contenu.trim() === "") {
  return res.status(400).json({ message: "Le contenu du commentaire est obligatoire" });
}const idCommentaire = result.insertId;
 cnx.query(
          "SELECT * FROM commentaire WHERE idCommentaire = ?",
          [idCommentaire],
          (err, rows) => {
            if (err)
              return res.status(500).json({ message: "Commentaire ajouté mais récupération échouée" });

            res.status(201).json({
              message: "Commentaire ajouté avec succès",
              commentaire: rows[0]
            });
    })
    })})
})

module.exports = router;