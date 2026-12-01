const express = require("express");
const router = express.Router();
const errorHandler = require("../errosHandler.js");
router.get('/:id',(req,res)=>{
    req.getConnection((err,cnx)=>{
        if(err) return errorHandler.handleConnectionError(err,res)
        const id=req.params.id
    cnx.query("select nom,prenom from utilisateur where idUtilisateur=?",[id],(err,rs)=>{
        res.json(rs[0])
    })
    })
})
router.post('/login/client', (req, res) => {
  req.getConnection((err, cnx) => {
    if (err)
      return res.status(500).json({ message: "Erreur serveur" });

    const { login, password } = req.body;

    cnx.query(
      "SELECT * FROM utilisateur WHERE login = ?",
      [login],
      (err, users) => {
        if (err)
          return res.status(500).json({ message: "Erreur serveur" });

        if (users.length === 0)
          return res.status(401).json({ message: "Identifiants invalides" });

        const user = users[0];

        // 🔐 Vérification mot de passe
        if (user.password !== password)
          return res.status(401).json({ message: "Identifiants invalides" });

        // 🔴 Vérification statut compte
        if (!user.statutCompte || user.statutCompte.toLowerCase() !== 'actif') {
          return res.status(403).json({
            message: "Votre compte n’est pas actif"
          });
        }

        // 👤 Vérifier que c'est bien un client
        cnx.query(
          "SELECT * FROM client WHERE idClient = ?",
          [user.idUtilisateur],
          (err, rows) => {
            if (err)
              return res.status(500).json({ message: "Erreur serveur" });

            if (rows.length === 0)
              return res.status(403).json({ message: "Accès réservé aux clients" });

            // ✅ Tout est OK
            res.status(200).json({
              message: "Connexion réussie",
              user: {
                id: user.idUtilisateur,
                login: user.login,
                fonction: "client"
              }
            });
          }
        );
      }
    );
  });
});



router.post('/login/staff', (req, res) => {
  req.getConnection((err, cnx) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });

    const { login, password, fonction } = req.body; // "agent" | "admin"

    cnx.query("SELECT * FROM utilisateur WHERE login = ?", [login], (err, users) => {
      if (err) return res.status(500).json({ message: "Erreur serveur" });
      if (users.length === 0) return res.status(401).json({ message: "Identifiants invalides" });

      const user = users[0];
      if (user.password !== password)
        return res.status(401).json({ message: "Identifiants invalides" });

      const table = fonction === "agent" ? "agent" : "administrateur";
      const col = fonction === "agent" ? "idAgent" : "idAdmin";

      cnx.query(`SELECT * FROM ${table} WHERE ${col} = ?`, [user.idUtilisateur], (err, rows) => {
        if (err) return res.status(500).json({ message: "Erreur serveur" });
        if (rows.length === 0)
          return res.status(403).json({ message: "Fonction incorrecte" });

        res.status(200).json({
          message: "Connexion réussie",
          user: {
            id: user.idUtilisateur,
            login: user.login,
            fonction
          }
        });
      });
    });
  });
});


module.exports = router;