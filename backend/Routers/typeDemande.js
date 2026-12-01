const express=require("express")
const router=express.Router()
const errorHandler=require("../errosHandler.js")

router.get("/modeles/all",(req,res)=>{
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)
        cnx.query('select * from modeleChamp order by nomModele',(err,result)=>{
            if(err)
                return errorHandler.handleQueryError(err,res)
            res.json(result)

        })
        
    })
})
function insertCDocs(cnx,idTypeDemande,documentsRequis,res){
     if(documentsRequis && documentsRequis.length>0){
                const docValues=documentsRequis.map(d=>[idTypeDemande,d.nomDoc,d.ordre])
                cnx.query('insert into documentRequis (idTypeDemande,nomDoc,ordre) values ?',[docValues],(err)=>{
                    if(err)
                return errorHandler.handleQueryError(err,res)
                })
            } 
        else    
            res.status(201).json({message:"type créé avec succès",idTypeDemande})
}
router.get("/:id/all", (req, res) => { // type avec docs et champs
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);
    const id = req.params.id;

    cnx.query("SELECT * FROM typeDemande WHERE idTypeDemande = ?", [id], (err, types) => {
      if (err || types.length === 0) return res.status(404).json({ message: "Type introuvable" });

      cnx.query("SELECT * FROM champ WHERE idTypeDemande = ? ORDER BY ordre", [id], (err, champs) => {
        if (err) return errorHandler.handleQueryError(err, res);

        cnx.query("SELECT * FROM documentRequis WHERE idTypeDemande = ? ORDER BY ordre", [id], (err, docs) => {
          if (err) return errorHandler.handleQueryError(err, res);

          res.json({
            ...types[0],
            champs,
            documentsRequis: docs
          });
        });
      });
    });
  });
});

router.get("/actifs",(req,res)=>{
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)
        cnx.query("select * from typeDemande where etat='actif' ",(err,result)=>{
            if(err)
                return errorHandler.handleQueryError(err,res)
            res.json(result)
        })
    })
})
router.get("/all",(req,res)=>{
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)
        cnx.query("select * from typeDemande order by nomType ",(err,result)=>{
            if(err)
                return errorHandler.handleQueryError(err,res)
            res.json(result)
        })
    })
})
router.get("/:id",(req,res)=>{
    const {id}=req.params
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)
        cnx.query("select * from typeDemande where idTypeDemande=?  order by nomType",[id],(err,result)=>{
            if(err)
                return errorHandler.handleQueryError(err,res)
            res.json(result)
        })
    })
})
router.post("/",(req,res)=>{
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)
        const {nomType,description,champs,documentsRequis}=req.body
        const etat=(champs && champs.length>0) ? "Actif" : "Inactif"

        cnx.query("insert into typeDemande (nomType,description,etat) values (?,?,?)",[nomType,description,etat],(err,result)=>{
            if(err){
                return errorHandler.handleQueryError(err,res)
            }
            const idTypeDemande=result.insertId
            if(champs && champs.length>0){
                const champValues=champs.map(ch=>[idTypeDemande,ch.idModele,ch.description,ch.ordre,ch.obligatoire])
                cnx.query("insert into champ (idTypeDemande,idModele,description,ordre,obligatoire) values ?",[champValues],(err)=>{
                    if(err)
                         return errorHandler.handleQueryError(err,res)
})
                 
                 insertCDocs(cnx,idTypeDemande,documentsRequis,res)}
            else 
                insertCDocs(cnx,idTypeDemande,documentsRequis,res)
             
               
        })
    })
    })
router.get("/:id/champs",(req,res)=>{
    const {id}=req.params
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)

        cnx.query("select * from champ c,modeleChamp m where idTypeDemande=? and c.idModele=m.idModele ",[id],(err,result)=>{
            if(err)
                return errorHandler.handleQueryError(err,res)
            res.json(result)
        })
    })
})
router.get("/:id/documentsRequis",(req,res)=>{
    const {id}=req.params
    req.getConnection((err,cnx)=>{
        if(err)
            return errorHandler.handleConnectionError(err,res)
        cnx.query("select * from documentRequis where idTypeDemande=? ",[id],(err,result)=>{
            if(err)
                return errorHandler.handleQueryError(err,res)
            res.json(result)
        })
    })
})
router.put("/:id", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const idType = req.params.id;
    const { nomType, description, champs, documentsRequis,etat } = req.body;

    cnx.query( "UPDATE typedemande SET nomType=?, description=?, etat=? WHERE idTypeDemande=?",
      [nomType, description,etat,idType],
      err => {
        if (err) return errorHandler.handleQueryError(err, res);

        // 🔹 1. Récupérer les anciens champs
        cnx.query(
          "SELECT idChamp FROM champ WHERE idTypeDemande=?",
          [idType],
          (err, anciens) => {
            if (err) return errorHandler.handleQueryError(err, res);

            const anciensIds = anciens.map(c => c.idChamp);
            const nouveauxIds = champs.filter(c => c.idChamp).map(c => c.idChamp);

            // 🔹 2. UPDATE champs existants
            champs.forEach(ch => {
              if (ch.idChamp) {
                cnx.query(
                  "UPDATE champ SET idModele=?, description=?, ordre=?, obligatoire=? WHERE idChamp=?",
                  [ch.idModele, ch.description, ch.ordre, ch.obligatoire, ch.idChamp]
                );
              }
            });

            // 🔹 3. INSERT nouveaux champs
            champs.filter(c => !c.idChamp).forEach(ch => {
              cnx.query(
                "INSERT INTO champ (idTypeDemande,idModele,description,ordre,obligatoire) VALUES (?,?,?,?,?)",
                [idType, ch.idModele, ch.description, ch.ordre, ch.obligatoire]
              );
            });

            // 🔹 4. DELETE champs supprimés (sans valeurs)
            const aSupprimer = anciensIds.filter(id => !nouveauxIds.includes(id));

            if (aSupprimer.length === 0) return traiterDocs();

            cnx.query(
              "SELECT DISTINCT idChamp FROM valeurschamps WHERE idChamp IN (?)",
              [aSupprimer],
              (err, bloqués) => {
                if (err) return errorHandler.handleQueryError(err, res);

                const interdits = bloqués.map(b => b.idChamp);
                const autorisés = aSupprimer.filter(id => !interdits.includes(id));

                if (autorisés.length > 0) {
                  cnx.query("DELETE FROM champ WHERE idChamp IN (?)", [autorisés]);
                }

                traiterDocs();
              }
            );

            // 🔹 Documents requis
            function traiterDocs() {
              cnx.query("DELETE FROM documentRequis WHERE idTypeDemande=?", [idType], err => {
                if (err) return errorHandler.handleQueryError(err, res);

                if (documentsRequis && documentsRequis.length > 0) {
                  const values = documentsRequis.map(d => [idType, d.nomDoc, d.ordre]);
                  cnx.query(
                    "INSERT INTO documentRequis (idTypeDemande,nomDoc,ordre) VALUES ?",
                    [values],
                    err => {
                      if (err) return errorHandler.handleQueryError(err, res);
                      res.json({ message: "Type modifié avec succès" });
                    }
                  );
                } else {
                  res.json({ message: "Type modifié avec succès" });
                }
              });
            }
          }
        );
      }
    );
  });
});


function insertDocs(cnx, idTypeDemande, documentsRequis, res) {
  if (documentsRequis && documentsRequis.length > 0) {
    const docValues = documentsRequis.map(d => [idTypeDemande, d.nomDoc, d.ordre]);
    cnx.query(
      "INSERT INTO documentRequis (idTypeDemande, nomDoc, ordre) VALUES ?",
      [docValues],
      (err) => {
        if (err) return errorHandler.handleQueryError(err, res);
        res.status(200).json({ message: "Type modifié avec succès" });
      }
    );
  } else {
    res.status(200).json({ message: "Type modifié avec succès" });
  }
}

module.exports=router