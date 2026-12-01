const express = require("express");
const router = express.Router();
const errorHandler = require("../errosHandler.js");
router.get('/hist/:id',(req,res)=>{
  req.getConnection((err,cnx)=>{
        if (err) return errorHandler.handleConnectionError(err, res);
        const id=req.params.id
        cnx.query("select * from historique where idUtilisateur=?",[id],(err,result)=>{
          if(err)
            return errorHandler.handleQueryError(err,res)
          res.status(200).json(result)
        })

  })
})
router.get("/all", (req, res) => { // all users agents + clients pour la liste 
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const sql = `
      SELECT 
        u.idUtilisateur,
        u.nom,
        u.prenom,
        u.email,
        u.statutCompte,
        CASE 
          WHEN a.idAgent IS NOT NULL THEN 'Agent'
          WHEN c.idClient IS NOT NULL THEN 'Client'
        END AS fonction
      FROM utilisateur u
  
      LEFT JOIN agent a ON a.idAgent = u.idUtilisateur
      LEFT JOIN client c ON c.idClient = u.idUtilisateur
          where idUtilisateur<>10
      ORDER BY u.nom, u.prenom
    `;

    cnx.query(sql, (err, result) => {
      if (err) return errorHandler.handleQueryError(err, res);
      res.json(result);
    });
  });
});

router.get("/client/:id", (req, res) => { // get client
  const { id } = req.params;

  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const sql = `
      SELECT 
        u.idUtilisateur,
        u.nom,
        u.prenom,
        u.email,
        u.login,
        u.statutCompte,
        u.numTel,
        u.adresse,
        c.idClient,
        u.cin,
        c.dateActivation,
        'Client' AS fonction
      FROM utilisateur u
      JOIN client c ON c.idClient = u.idUtilisateur
      WHERE u.idUtilisateur = ?
    `;

    cnx.query(sql, [id], (err, result) => {
      if (err) return errorHandler.handleQueryError(err, res);
      res.json(result[0]);
    });
  });
});

router.get("/informsUser/:id", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });

    const id = req.params.id;

    cnx.query(
      "SELECT prenom, nom, email, login, adresse, numTel FROM utilisateur WHERE idUtilisateur = ?",
      [id],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "Erreur récupération données" });
        if (rows.length === 0) return res.status(404).json({ message: "Utilisateur introuvable" });
        res.status(200).json(rows[0]);
      }
    );
  });
});
router.patch("/:id/changePassword", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });

    const id = req.params.id;
    const { ancienPassword, nouveauPassword } = req.body;

    cnx.query(
      "SELECT password FROM utilisateur WHERE idUtilisateur=?",
      [id],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "Erreur serveur" });
        if (rows.length === 0) return res.status(404).json({ message: "Utilisateur introuvable" });

        if (rows[0].password !== ancienPassword)
          return res.status(401).json({ message: "Ancien mot de passe incorrect" });

        cnx.query(
          "UPDATE utilisateur SET password=? WHERE idUtilisateur=?",
          [nouveauPassword, id],
          (err) => {
            if (err) return res.status(500).json({ message: "Erreur modification mot de passe" });

            cnx.query(
              `INSERT INTO historique (idUtilisateur,typeAction,fonctionUser,description,dateAction)
               VALUES (?,?,?,?,NOW())`,
              [id, "Modification mot de passe", "Utilisateur", "Changement du mot de passe"],
              () => {}
            );

            res.status(200).json({ message: "Mot de passe modifié avec succès" });
          }
        );
      }
    );
  });
});

router.put("/modifyInfos/:id", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });

    const id = req.params.id;
    const { prenom, nom, email, login, adresse, numTel } = req.body;

    cnx.query(
      `UPDATE utilisateur 
       SET prenom=?, nom=?, email=?, login=?, adresse=?, numTel=? 
       WHERE idUtilisateur=?`,
      [prenom, nom, email, login, adresse, numTel, id],
      (err, result) => {
        if (err) return res.status(500).json({ message: "Erreur modification" });
        res.status(200).json({ message: "Informations mises à jour avec succès" });
      }
    );
  });
});

router.post("/", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const { nom, dateEmbauche, prenom, email, login, cin, adresse, numTel, password } = req.body;

    cnx.query(
      "insert into utilisateur (nom,statutCompte, prenom, email, login, cin, adresse, numTel, password,dateCreation) values (?,'actif',?, ?, ?, ?, ?, ?, ?, now())",
      [nom, prenom, email, login, cin, adresse, numTel, password],
      (err, result) => {
      
         if (err) {
  if (err.code === 'ER_DUP_ENTRY') {
    if (err.message.includes('login')) {
      return res.status(409).json({ field: 'login', message: "Ce login existe déjà" });
    }
    if (err.message.includes('cin')) {
      return res.status(409).json({ field: 'cin', message: "Ce CIN existe déjà" });
    }
    if (err.message.includes('email')) {
      return res.status(409).json({ field: 'email', message: "Cet email existe déjà" });
    }
  }

  return res.status(500).json({ message: "Erreur lors de la création du compte" });
}

        

        let idAgent = result.insertId;

        cnx.query(
          'insert into agent (idAgent, dateEmbauche) values (?, ?)',
          [idAgent, dateEmbauche],
          (err, result) => {
            if (err) return errorHandler.handleQueryError(err, res);
            res.status(201).json({ message: "Utilisateur créé avec succès - en attente d'activation" });
          }
        );
      }
    );
  });
});
router.get("/",(req,res)=>{
    req.getConnection((err,cnx)=>{
   if (err) return errorHandler.handleConnectionError(err, res);
  cnx.query("select u.*, a.dateEmbauche,u.statutCompte from utilisateur u,agent a where idUtilisateur=idAgent ;",(err,result)=>{
    if(err) return errorHandler.handleQueryError(err,result)
        res.json(result)
  }) }) })

  router.get("/actifs",(req,res)=>{ //affiche aussir le nombre de dms
    req.getConnection((err,cnx)=>{
   if (err) return errorHandler.handleConnectionError(err, res);
  cnx.query("select u.*, a.dateEmbauche,u.statutCompte ,(select count(*) from demande where idAgent=a.idAgent and statut='En cours de traitement') as nombreDms from utilisateur u,agent a where idUtilisateur=idAgent and (u.statutCompte='Actif' or u.statutCompte='actif')  order by nombreDms;",(err,result)=>{
    if(err) return errorHandler.handleQueryError(err,result)
        res.json(result)
  }) }) })

  router.get("/:id",(req,res)=>{
    req.getConnection((err,cnx)=>{
        const id=req.params.id
   if (err) return errorHandler.handleConnectionError(err, res);
  cnx.query("select u.*, a.dateEmbauche,u.statutCompte from utilisateur u,agent a where idUtilisateur=idAgent and idAgent=? ;",[id],(err,result)=>{
    if(err) return errorHandler.handleQueryError(err,result)
        res.json(result)
  }) }) })
router.patch("/:id", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const idAgent = req.params.id;
    const { nom, prenom, email, login, cin, adresse, numTel, password, dateEmbauche } = req.body;

    // 1️⃣ Update utilisateur
    cnx.query(
      `UPDATE utilisateur 
       SET nom=?, prenom=?, email=?, login=?, cin=?, adresse=?, numTel=?, password=? 
       WHERE idUtilisateur=?`,
      [nom, prenom, email, login, cin, adresse, numTel, password, idAgent],
      (err) => {
        if (err)
          return res.status(500).json({ msg: "Erreur lors de la mise à jour utilisateur" });

        // 2️⃣ Update agent
        cnx.query(
          `UPDATE agent SET dateEmbauche=? WHERE idAgent=?`,
          [dateEmbauche, idAgent],
          (err) => {
            if (err)
              return res.status(500).json({ msg: "Erreur lors de la mise à jour agent" });

            res.status(200).json({ msg: "Agent modifié avec succès" });
          }
        );
      }
    );
  });
});
router.patch("/:id/statut", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    const idAgent = req.params.id;
    const { statutCompte, newAgentId, idAdmin } = req.body; // 👈 camelCase comme Angular

    cnx.query(
      "UPDATE utilisateur SET statutCompte=? WHERE idUtilisateur=?;",
      [statutCompte, idAgent],
      (err) => {
        if (err)
          return res.status(500).json({ msg: "Erreur lors de la mise à jour agent" });

        // ✅ ACTIVATION
        if (statutCompte === "Actif") {
          return res.status(200).json({ message: "Compte activé avec succès" });
        }

        // ❌ DÉSACTIVATION
        cnx.query(
          "SELECT idAgent FROM agent WHERE idAgent=?",
          [newAgentId],
          (err, rows) => {
            if (err || rows.length === 0)
              return res.status(400).json({ msg: "Agent de réaffectation invalide" });

            const newIdAgent = rows[0].idAgent;

            cnx.query(
              "SELECT idDemande FROM demande WHERE idAgent=? AND statut IN ('Soumise','En cours de traitement','En attente de documents','En attente de correction')",
              [idAgent],
              (err, demandes) => {
                if (err)
                  return res.status(500).json({ msg: "Erreur récupération demandes" });

                if (demandes.length === 0) {
                  return res.status(200).json({
                    message: "Compte désactivé (aucune demande à réaffecter)"
                  });
                }

                const ids = demandes.map(d => d.idDemande);
                const placeholders = ids.map(() => "?").join(",");

                cnx.query(
                  `UPDATE demande SET idAgent=? WHERE idDemande IN (${placeholders})`,
                  [newIdAgent, ...ids],
                  (err) => {
                    if (err)
                      return res.status(500).json({ msg: "Erreur réaffectation demandes" });

                    const values = ids.map(idDemande => [
                      idAdmin,
                      newIdAgent,
                      idDemande,
                      new Date()
                    ]);

                    cnx.query(
                      "INSERT INTO affectation (idAdmin,idAgent,idDemande,dateAffectation) VALUES ?",
                      [values],
                      (err) => {
                        if (err)
                          return res.status(500).json({ msg: "Erreur insertion affectation" });

                        res.status(200).json({
                          message: "Compte désactivé et demandes réaffectées avec succès"
                        });
                      }
                    );
                  }
                );
              }
            );
          }
        );
      }
    );
  });
});
router.get("/:idAgent/dashboard", (req, res) => {
  req.getConnection((err, cnx) => {
    if (err)
      return res.status(500).json({ message: "Erreur connexion DB" });

    const idAgent = req.params.idAgent;

    const stats = {
      nonTraitees: 0,
      traiteesAujourdHui: 0,
      prioritaires: 0,
      enAttenteClient: 0
    };

    // 1️⃣ Demandes non traitées
    cnx.query(
      `SELECT COUNT(*) AS total
       FROM demande
       WHERE idAgent = ?
       AND statut = 'En cours de traitement'`,
      [idAgent],
      (err, result) => {
        if (!err) stats.nonTraitees = result[0].total;

        // 2️⃣ Demandes traitées aujourd’hui
        cnx.query(
          `SELECT COUNT(*) AS total
           FROM historique
           WHERE idUtilisateur = ?
           AND typeAction = 'Traitement demande'
           AND DATE(dateAction) = CURDATE()`,
          [idAgent],
          (err, result) => {
            if (!err) stats.traiteesAujourdHui = result[0].total;

            // 3️⃣ Demandes prioritaires (anciennes)
            cnx.query(
              `SELECT COUNT(*) AS total
               FROM demande
               WHERE idAgent = ?
               AND statut = 'En cours de traitement'
               AND dateCreation < DATE_SUB(NOW(), INTERVAL 7 DAY)`,
              [idAgent],
              (err, result) => {
                if (!err) stats.prioritaires = result[0].total;

                // 4️⃣ En attente de retour client
                cnx.query(
                  `SELECT COUNT(*) AS total
                   FROM demande
                   WHERE idAgent = ?
                   AND statut IN (
                     'En attente de documents',
                     'En attente de correction'
                   )`,
                  [idAgent],
                  (err, result) => {
                    if (!err) stats.enAttenteClient = result[0].total;

                    // ✅ Réponse finale
                    res.status(200).json(stats);
                  }
                );
              }
            );
          }
        );
      }
    );
  });
});

// 🔹 Activer client (Inactif ou En attente → Actif)
router.put("/client/:id/activer", (req, res) => {
  const { id } = req.params;
  const { idAdmin } = req.body;

  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    cnx.query(
      "UPDATE utilisateur SET statutCompte='Actif' WHERE idUtilisateur=?",
      [id],
      err => {
        if (err) return errorHandler.handleQueryError(err, res);
        res.json({ message: "Compte client activé avec succès" });
      }
    );
  });
});


// 🔹 Désactiver client (Actif → Inactif)
router.put("/client/:id/desactiver", (req, res) => {
  const { id } = req.params;
  const { idAdmin } = req.body;

  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    cnx.query(
      "UPDATE utilisateur SET statutCompte='Inactif' WHERE idUtilisateur=?",
      [id],
      err => {
        if (err) return errorHandler.handleQueryError(err, res);
        res.json({ message: "Compte client désactivé avec succès" });
      }
    );
  });
});

router.put("/client/:id", (req, res) => {
  const { id } = req.params;
  const {
    nom,
    prenom,
    cin,
    adresse,
    email,
    numTel,
    login
  } = req.body;

  req.getConnection((err, cnx) => {
    if (err) return errorHandler.handleConnectionError(err, res);

    cnx.beginTransaction(err => {
      if (err) return errorHandler.handleConnectionError(err, res);

      cnx.query(
        `UPDATE utilisateur 
         SET nom=?, prenom=?, adresse=?, email=?, numTel=?, login=? 
         WHERE idUtilisateur=?`,
        [nom, prenom, adresse, email, numTel, login, id],
        err => {
          if (err)
            return cnx.rollback(() =>
              errorHandler.handleQueryError(err, res)
            );

          cnx.query(
            `UPDATE Utilisateur SET cin=? WHERE idUtilisateur=?`,
            [cin, id],
            err => {
              if (err)
                return cnx.rollback(() =>
                  errorHandler.handleQueryError(err, res)
                );

              cnx.commit(err => {
                if (err)
                  return cnx.rollback(() =>
                    errorHandler.handleQueryError(err, res)
                  );

                res.json({ message: "Client modifié avec succès" });
              });
            }
          );
        }
      );
    });
  });
});
router.post("/register", (req, res) => {
  const {
    nom,
    prenom,
    email,
    login,
    cin,
    adresse,
    numTel,
    password
  } = req.body;

  req.getConnection((err, cnx) => {
    if (err) return res.status(500).json({ message: "Erreur connexion BD" });

    const utilisateur = {
      nom,
      prenom,
      email,
      login,
      cin,
      adresse,
      numTel,
      password,
      dateCreation: new Date(),
      statutCompte: "En attente"
    };

    cnx.query("INSERT INTO utilisateur SET ?", utilisateur, (err, result) => {
      if (err) {
  if (err.code === 'ER_DUP_ENTRY') {
    if (err.message.includes('login')) {
      return res.status(409).json({ field: 'login', message: "Ce login existe déjà" });
    }
    if (err.message.includes('cin')) {
      return res.status(409).json({ field: 'cin', message: "Ce CIN existe déjà" });
    }
    if (err.message.includes('email')) {
      return res.status(409).json({ field: 'email', message: "Cet email existe déjà" });
    }
  }

  return res.status(500).json({ message: "Erreur lors de la création du compte" });
}


      const idUtilisateur = result.insertId;

      cnx.query(
        "INSERT INTO client (idClient, dateActivation) VALUES (?, NULL)",
        [idUtilisateur],
        (err2) => {
          if (err2) return res.status(500).json({ message: "Erreur création client" });

          res.status(201).json({ message: "Inscription réussie" });
        }
      );
    });
  });
});
router.get('/admin/dash', (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) {
      return res.status(500).json({ message: "Erreur connexion base" });
    }

    const result = {};

    // 1️⃣ Demandes non affectées (Soumises)
    const q1 = `
      SELECT COUNT(*) AS total
      FROM demande
      WHERE statut = 'Soumise'
    `;

    // 2️⃣ Demandes validées aujourd’hui
    const q2 = `
      SELECT COUNT(DISTINCT d.idDemande) AS total
      FROM historique h
      JOIN demande d ON d.idDemande = h.idDemande
      WHERE h.typeAction = 'Validation demande'
        AND DATE(h.dateAction) = CURDATE()
    `;

    // 3️⃣ Demandes prioritaires
    const q3 = `
      SELECT COUNT(*) AS total
      FROM demande
      WHERE statut  IN ('Soumise', 'Traitée - En attente d’approbation')
    `;

    // 4️⃣ Demandes en cours de traitement
    const q4 = `
      SELECT COUNT(*) AS total
      FROM demande
      WHERE statut = 'En cours de traitement'
    `;

    cnx.query(q1, (e1, r1) => {
      if (e1) return res.status(500).json({ message: "Erreur soumises" });
      result.soumises = r1[0].total;

      cnx.query(q2, (e2, r2) => {
        if (e2) return res.status(500).json({ message: "Erreur validations" });
        result.valideesAujourdHui = r2[0].total;

        cnx.query(q3, (e3, r3) => {
          if (e3) return res.status(500).json({ message: "Erreur prioritaires" });
          result.prioritaires = r3[0].total;

          cnx.query(q4, (e4, r4) => {
            if (e4) return res.status(500).json({ message: "Erreur en cours" });
            result.enCours = r4[0].total;

            res.json(result);
          });
        });
      });
    });
  });
});

module.exports = router;
