function handleQueryError(err, res) {
  console.error(err);

  switch (err.code) {
    case "ER_DUP_ENTRY":
      return res.status(409).json({ message: "Donnée déjà existante" });

    case "ER_NO_REFERENCED_ROW_2":
      return res.status(400).json({ message: "Référence invalide" });

    case "ER_ROW_IS_REFERENCED_2":
      return res.status(409).json({ message: "Impossible — donnée utilisée ailleurs" });

    case "ER_BAD_NULL_ERROR":
      return res.status(400).json({ message: "Champ obligatoire manquant" });

    case "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD":
      return res.status(400).json({ message: "Type de donnée invalide" });

    default:
      return res.status(500).json({ message: "Erreur serveur" });
  }

}
function handleConnectionError(err, res) {
  console.error(err);
  return res.status(500).json({ message: "Erreur de connexion à la base" });
}


module.exports={handleConnectionError,handleQueryError}
