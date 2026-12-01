const express = require("express");
const router = express.Router();
const upload = require("../middlewares/multer.js");
const errorHandler = require("../errosHandler.js");
const path = require("path");

router.post("/", upload.any(), (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    let { idClient, idTypeDemande, description, valeurs } = req.body;
    let champs = [];

    // 🔎 validations de base
    if (!idClient || !idTypeDemande) {
      return res.status(400).json({
        message: "Client ou type de demande manquant"
      });
    }

    // ✅ parser les valeurs des champs
    if (valeurs) {
      try {
        champs = JSON.parse(valeurs);
      } catch (e) {
        return res.status(400).json({
          message: "Format des valeurs invalide"
        });
      }
    }

    // 1️⃣ Créer la demande
    cnx.query(
      "INSERT INTO Demande (idClient, idTypeDemande, description) VALUES (?, ?, ?)",
      [idClient, idTypeDemande, description || null],
      (err, result) => {
        if (err) return errorHandler.handleQueryError(err, res);

        const idDemande = result.insertId;

        // 2️⃣ Insérer les valeurs des champs
        if (champs.length > 0) {
          const valeursData = champs.map(ch => [
            idDemande,
            ch.idChamp,
            ch.valeur
          ]);

          cnx.query(
            "INSERT INTO valeursChamps (idDemande, idChamp, valeur) VALUES ?",
            [valeursData],
            err => {
              if (err) {
                console.error("Erreur insertion valeurs champs:", err);
              }
            }
          );
        }

        // 3️⃣ Insérer les fichiers
        if (req.files && req.files.length > 0) {
          const fichiers = req.files.map(f => {
            let idDocRequis = null;
            let estRequis = false;

            if (f.fieldname.startsWith("docRequis_")) {
              idDocRequis = parseInt(f.fieldname.split("_")[1]);
              estRequis = true;
            }

            return [
              idDemande,
              idDocRequis,
              estRequis,
              f.originalname,
              f.path,
              path.extname(f.originalname).substring(1)
            ];
          });

          cnx.query(
            "INSERT INTO fichierDepose (idDemande, idDocRequis, estRequis, nomFichier, cheminFichier, extension) VALUES ?",
            [fichiers],
            err => {
              if (err) return errorHandler.handleQueryError(err, res);
            }
          );
        }

        // ✅ réponse finale
        res.status(201).json({
          message: "Demande créée avec succès",
          idDemande
        });
      }
    );
  });
});
router.get('/',(req,res)=>{
  req.getConnection((err,cnx)=>{
    if(err)
      return errorHandler.handleConnectionError(err,res)
    cnx.query("select * from demande",(err,result)=>{
      if(err)
        return errorHandler.handleQueryError(err,res)
      res.json(result)
    })
  })
})
router.get("/demande_NomType/:idAgent/:idClient", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const idAgent = parseInt(req.params.idAgent);
    const idClient = parseInt(req.params.idClient);

    let sql = `
      SELECT d.*, t.nomType
      FROM demande d
      JOIN typedemande t ON d.idTypeDemande = t.idTypeDemande
      WHERE 1=1
    `;
    const params = [];

    if (idAgent !== 0) {
      sql += " AND d.idAgent = ?";
      params.push(idAgent);
    }

    if (idClient !== 0) {
      sql += " AND d.idClient = ?";
      params.push(idClient);
    }

    cnx.query(sql, params, (err, result) => {
      if (err) return errorHandler.handleQueryError(err, res);
      res.json(result);
    });
  });
});


router.get('/statusCount',(req,res)=>{
  req.getConnection((err,cnx)=>{
    if(err)
      return errorHandler.handleConnectionError(err,res)
    cnx.query("select statut , count(*) as total from demande group by statut",(err,result)=>{
      if(err)
        return errorHandler.handleQueryError(err,res)
      res.json(result)
    })
  })
})
router.get("/details/:id", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) {
      return res.status(500).json({ erreur: "Erreur de connexion" });
    }

    const idDemande = req.params.id;

    // ========================================
    // 1. DEMANDE + TYPE
    // ========================================
    const queryDemande = `
      SELECT 
        d.idDemande,
        d.idClient,
        d.idTypeDemande,
        d.statut,
        d.idAgent,
        d.description,
        d.dateCreation,
        t.nomType
      FROM Demande d
      JOIN TypeDemande t ON d.idTypeDemande = t.idTypeDemande
      WHERE d.idDemande = ?
    `;

    cnx.query(queryDemande, [idDemande], (err, demandeRows) => {
      if (err) return res.status(500).json({ erreur: "Erreur récupération demande" });
      if (demandeRows.length === 0) return res.status(404).json({ message: "Demande introuvable" });

      const demande = demandeRows[0];

      // ========================================
      // 2. CHAMPS
      // ========================================
      const queryChamps = `
        SELECT 
          c.idChamp, c.description, c.ordre, c.obligatoire,
          m.nomModele, m.typeHTML, m.placeholder, m.tailleMin, m.tailleMax
        FROM Champ c
        JOIN ModeleChamp m ON c.idModele = m.idModele
        WHERE c.idTypeDemande = ?
        ORDER BY c.ordre
      `;

      cnx.query(queryChamps, [demande.idTypeDemande], (err, champsRows) => {
        if (err) return res.status(500).json({ erreur: "Erreur récupération champs" });

        // ========================================
        // 3. VALEURS DES CHAMPS
        // ========================================
        cnx.query(
          "SELECT idChamp, valeur FROM ValeursChamps WHERE idDemande=?",
          [idDemande],
          (err, valeursRows) => {
            if (err) return res.status(500).json({ erreur: "Erreur récupération valeurs" });

            const valeursMap = {};
            valeursRows.forEach(v => valeursMap[v.idChamp] = v.valeur);

            const champsAvecValeurs = champsRows.map(ch => ({
              ...ch,
              valeur: valeursMap[ch.idChamp] || ""
            }));

            // ========================================
            // 4. FICHIERS
            // ========================================
            cnx.query(
              `SELECT * FROM FichierDepose WHERE idDemande=? ORDER BY estRequis DESC, dateDepot`,
              [idDemande],
              (err, fichiersRows) => {
                if (err) return res.status(500).json({ erreur: "Erreur récupération fichiers" });

                // ========================================
                // 5. DOCUMENTS REQUIS
                // ========================================
                cnx.query(
                  "SELECT * FROM DocumentRequis WHERE idTypeDemande=? ORDER BY ordre",
                  [demande.idTypeDemande],
                  (err, docsRequisRows) => {
                    if (err) return res.status(500).json({ erreur: "Erreur récupération documents requis" });

                    // ========================================
                    // 6. COMMENTAIRES
                    // ========================================
                    cnx.query(
                      "SELECT * FROM Commentaire WHERE idDemande=? ORDER BY dateCreation DESC",
                      [idDemande],
                      (err, comments) => {
                        if (err) return res.status(500).json({ erreur: "Erreur récupération commentaires" });

                        // ========================================
                        // 7. HISTORIQUE
                        // ========================================
                        cnx.query(
                          "SELECT * FROM Historique WHERE idDemande=? ORDER BY dateAction DESC",
                          [idDemande],
                          (err, history) => {
                            if (err) return res.status(500).json({ erreur: "Erreur récupération historique" });

                            // ========================================
                            // 8. AFFECTATION
                            // ========================================
                            cnx.query(
                              "SELECT * FROM Affectation WHERE idDemande=?",
                              [idDemande],
                              (err, aff) => {
                                if (err) return res.status(500).json({ erreur: "Erreur récupération affectation" });

                                // ========================================
                                // 9. RÉPONSE FINALE
                                // ========================================
                                res.json({
                                  demande,
                                  champs: champsAvecValeurs,
                                  fichiers: fichiersRows,
                                  documentsRequis: docsRequisRows,
                                  commentaires: comments,
                                  historique: history,
                                  affectation: aff
                                });
                            });
                        });
                    });
                });
            });
        });
      });
    });
  });
});

router.put("/modify", upload.any(), (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return res.status(500).json({ message: "Erreur connexion" });

    let { idDemande, description, valeurs, fichiersASupprimer } = req.body;

    if (!idDemande) {
      return res.status(400).json({ message: "idDemande manquant" });
    }

    // Parser JSON
    if (valeurs && typeof valeurs === "string") {
      valeurs = JSON.parse(valeurs);
    }

    if (fichiersASupprimer && typeof fichiersASupprimer === "string") {
      fichiersASupprimer = JSON.parse(fichiersASupprimer);
    }

    // ========================================
    // 1️⃣ Update description
    // ========================================
    cnx.query(
      "UPDATE Demande SET description = ? WHERE idDemande = ?",
      [description || null, idDemande],
      (err) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Erreur update demande" });
        }

        // ========================================
        // 2️⃣ Update valeurs des champs
        // ========================================
        if (valeurs && Array.isArray(valeurs)) {
          valeurs.forEach(v => {
            cnx.query(
              "UPDATE ValeursChamps SET valeur = ? WHERE idDemande = ? AND idChamp = ?",
              [v.valeur, idDemande, v.idChamp]
            );
          });
        }

        // ========================================
        // 3️⃣ SUPPRESSION DES FICHIERS EXISTANTS
        // ========================================
        if (fichiersASupprimer && fichiersASupprimer.length > 0) {
          console.log("🗑️ Fichiers à supprimer :", fichiersASupprimer);

          cnx.query(
            "DELETE FROM FichierDepose WHERE idFichier IN (?)",
            [fichiersASupprimer],
            (err, result) => {
              if (err) {
                console.error("Erreur suppression fichiers :", err);
              } else {
                console.log(`🗑️ ${result.affectedRows} fichiers supprimés`);
              }
            }
          );
        }

        // ========================================
        // 4️⃣ TRAITEMENT DES FICHIERS UPLOADÉS
        // ========================================
        if (req.files && req.files.length > 0) {

          const fichiersInsert = [];

          req.files.forEach(f => {

            // 🔹 Remplacement fichier existant
            if (f.fieldname.startsWith("remplacement_")) {
              const idFichier = parseInt(f.fieldname.split("_")[1]);

              cnx.query(
                `UPDATE FichierDepose 
                 SET nomFichier = ?, cheminFichier = ?, extension = ?, dateDepot = NOW()
                 WHERE idFichier = ?`,
                [
                  f.originalname,
                  f.path,
                  path.extname(f.originalname).substring(1),
                  idFichier
                ]
              );
            }

            // 🔹 Nouveau document requis redéposé
            else if (f.fieldname.startsWith("docRequis_")) {
              const idDocRequis = parseInt(f.fieldname.split("_")[1]);

              fichiersInsert.push([
                idDemande,
                idDocRequis,
                true,               // estRequis = true
                f.originalname,
                f.path,
                path.extname(f.originalname).substring(1)
              ]);
            }

            // 🔹 Nouveau document supplémentaire
            else if (f.fieldname.startsWith("docSup_")) {
              fichiersInsert.push([
                idDemande,
                null,               // idDocRequis = NULL
                false,              // estRequis = false
                f.originalname,
                f.path,
                path.extname(f.originalname).substring(1)
              ]);
            }
          });

          // Insertion des nouveaux fichiers
          if (fichiersInsert.length > 0) {
            cnx.query(
              `INSERT INTO FichierDepose 
               (idDemande, idDocRequis, estRequis, nomFichier, cheminFichier, extension) 
               VALUES ?`,
              [fichiersInsert],
              (err) => {
                if (err) {
                  console.error("Erreur insertion nouveaux fichiers :", err);
                }
              }
            );
          }
        }

        // ========================================
        // 5️⃣ RÉPONSE FINALE
        // ========================================
        res.json({ message: "Demande modifiée avec succès" });
      }
    );
  });
});
router.delete("/:id",(req,res)=>{
  req.getConnection((err,cnx)=>{
    if(err) return errorHandler.handleConnectionError(err,res)
    const id=req.params.id
  cnx.query("delete from demande where idDemande=?",[id],(err,result)=>{
    if(err) return res.status(500).json({err:"Erreur lors de la suppression de la demande"})
    res.status(200).json({message:"Demande Supprimée avec succès"})
  })
  })
})
router.patch("/:id/editStatut", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err)
      return errorHandler.handleConnectionError(err, res);

    const idDemande = req.params.id;
    const { statut } = req.body;

    let responseStatut = "Statut modifié";
    if (statut === "Soumise") responseStatut = "Demande soumise avec succès";
    else if (statut === "En cours de traitement") responseStatut = "Demande en cours de traitement";
    else if (statut === "En attente de documents") responseStatut = "Demande en attente de documents";
    else if (statut === "En attente de correction") responseStatut = "Demande en attente de correction";
    else if (statut === "Traitée - En attente d'approbation") responseStatut = "Demande traitée, en attente d'approbation";
    else if (statut === "Approuvée") responseStatut = "Demande approuvée avec succès";
    else if (statut === "Refusée") responseStatut = "Demande refusée avec succès";

    // 1️⃣ Update statut
    cnx.query(
      "UPDATE demande SET statut = ? WHERE idDemande = ?",
      [statut, idDemande],
      (err, result) => {
        if (err)
          return res.status(500).json({
            message: "Erreur lors du changement du statut"
          });

        // 2️⃣ Récupérer le client
        cnx.query(
          "SELECT idClient FROM demande WHERE idDemande = ?",
          [idDemande],
          (err, rows) => {
            if (err || rows.length === 0) {
              return res.status(200).json({
                message: responseStatut,
                warning: "Statut modifié mais client introuvable pour notification"
              });
            }

            const idClient = rows[0].idClient;
            const contenu = `Votre demande ${idDemande} : ${responseStatut}`;

            // 3️⃣ Notification (non bloquante)
            cnx.query(
              `INSERT INTO notification 
               (idDestinataire, idDemande, contenu, dateCreation, marqueLue)
               VALUES (?, ?, ?, NOW(), 0)`,
              [idClient, idDemande, contenu],
              (err) => {
                if (err) {
                  return res.status(200).json({
                    message: responseStatut,
                    warning: "Statut modifié mais notification non envoyée"
                  });
                }

                // ✅ Tout est OK
                res.status(200).json({ message: responseStatut });
              }
            );
          }
        );
      }
    );
  });
});

  router.post("/affect",(req,res)=>{
    req.getConnection((err, cnx) => {
    if (err) 
      return errorHandler.handleConnectionError(err, res);
  
    const{idAgent,idAdmin,idDemande}=req.body
    console.log(idAgent,idAdmin,idDemande)
    cnx.query("insert into affectation (idAdmin,idAgent,idDemande) values (?,?,?)",[idAdmin,idAgent,idDemande],(err,result)=>{
      if(err) return res.status(500).json({err:"Erreur d'enregistrement de l'affectation"})
        cnx.query("update demande set idAgent=? ,statut='En cours de traitement' where idDemande=?",[idAgent,idDemande],(err,resultAjout)=>{
      if(err) return res.status(500).json({err:"Erreur d'affectation "})
       return res.status(200).json({ message: "Demande affectée avec succès !" });
        })
    })
  })
  })
module.exports = router
