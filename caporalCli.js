const fs = require("node:fs/promises");
const PlaParser = require("./PlaParser.js");
const cli = require("@caporal/core").default;
const FICHIER_JSON = "Donnees_json/donnees_stockee.json"


function lirePlanning(file, logger, suite) {
  fs.readFile(file, "utf8", function(err, data) {
    if (err) {
      logger.warn("Impossible de lire le fichier : " + err.message);
      return;
    }

    const parser = new PlaParser();

    if (!parser.parse(data)) {
      logger.warn("Le fichier contient " + parser.errorCount + " erreur(s).");
      return;
    }

    suite(parser);
  });
}




function afficherCreneau(creneau, logger) {
        let texte = creneau.jour +
        " — créneau " + creneau.heure +
        " — " + creneau.nom;

    if (creneau.metier) {
        texte += " — métier : " + creneau.metier;
    }

    if (creneau.adresse) {
        texte += " — adresse : " + creneau.adresse;
    }

    logger.info(texte);
    }

function calcHoraire(index) {
  const debut = (index * 30);
  const heure_debut = (Math.floor(debut / 60));
  const minutes_debut = debut % 60;
  const heure_fin = (Math.floor((debut + 30) / 60));
  const minutes_fin = (debut+30) % 60;

  return(String(heure_debut).padStart(2, "0") + ":" + String(minutes_debut).padStart(2, "0") + " - " + String(heure_fin).padStart(2, "0") + ":" + String(minutes_fin).padStart(2, "0"));
}

function analyserCreneau(brut) {
  const correspondance = brut.match(/^(.*?)\s*\((.*?)\)\s*$/);

  if (correspondance) {
    return {
      service: correspondance[1].trim(),
      intervenant: correspondance[2].trim()
    };
  }

  return {
    service: brut.trim(),
    intervenant: ""
  };
}

function analyserFichierPla(contenu) {
  const JOURS = [
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
  "dimanche"
  ];
  const NOMBRE_CRENEAUX = 48;

  const lignes = contenu
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter(ligne => ligne.trim() !== "");

  if (lignes.length < 2) {
    throw new Error("Fichier PLA incomplet.");
  }

  const correspondance = lignes[0].match(
    /^###\s*(.*?)\s*--\s*(.*)$/
  );

  if (!correspondance) {
    throw new Error("En-tête du bénéficiaire invalide.");
  }

  const beneficiaire = {
    nom: correspondance[1].trim(),
    adresse: correspondance[2].trim()
  };

  const joursFichier = lignes[1]
    .split(";")
    .map(jour => jour.trim())
    .filter(Boolean);

  if (JSON.stringify(joursFichier) !== JSON.stringify(JOURS)) {
    throw new Error("Les jours du planning sont invalides.");
  }

  const lignesCreneaux = lignes.slice(2);

  if (lignesCreneaux.length !== NOMBRE_CRENEAUX) {
    throw new Error(
      "Le planning doit contenir exactement 48 créneaux par jour."
    );
  }

  const planning = {};

  JOURS.forEach(jour => {
    planning[jour] = [];
  });

  lignesCreneaux.forEach((ligne, index) => {
    const cellules = ligne.split(";");
    if (cellules[cellules.length - 1].trim() === "") {
      cellules.pop();
    }

    if (cellules.length !== 7) {
      throw new Error(
        "Nombre de colonnes invalide à la ligne " + (index + 3)
      );
    }

    cellules.forEach((cellule, jourIndex) => {
      const brut = cellule.trim();
      if (brut.toLowerCase() === "vide" || brut === "") {
        return;
      }

      const informations = analyserCreneau(brut);
      const jour = JOURS[jourIndex];

      planning[jour].push({
        index_creneau: index,
        horaire_estime: calcHoraire(index),
        service: informations.service,
        intervenant: informations.intervenant,
        brut: brut
      });
    });
  });

  return {
    format: "pla",
    beneficiaire: beneficiaire,
    nombre_creneaux_par_jour: NOMBRE_CRENEAUX,
    planning: planning
  };
}

async function importerFichierPla(chemin) {
  const contenu = await fs.readFile(chemin, "utf8");

  return analyserFichierPla(contenu);
}

async function chargerBasePlannings() {
  try {
    const contenu = await fs.readFile(FICHIER_JSON, "utf8");
    const base = JSON.parse(contenu);

    if (
      base.format !== "pla" ||
      !Array.isArray(base.beneficiaires)
    ) {
      throw new Error("Structure du fichier JSON invalide.");
    }

    return base;

  } catch (err) {
    if (err.code === "ENOENT") {
      return {
        format: "pla",
        beneficiaires: []
      };
    }

    throw err;
  }
}

async function enregistrerPlanning(nouveauPlanning) {
  const base = await chargerBasePlannings();

  const index = base.beneficiaires.findIndex(function(element) {
    return (
      element.beneficiaire.nom.toLowerCase() ===
        nouveauPlanning.beneficiaire.nom.toLowerCase() &&
      element.beneficiaire.adresse.toLowerCase() ===
        nouveauPlanning.beneficiaire.adresse.toLowerCase()
    );
  });

  if (index !== -1) {
    base.beneficiaires[index] = nouveauPlanning;
  } else {
    base.beneficiaires.push(nouveauPlanning);
  }

  await fs.writeFile(
    FICHIER_JSON,
    JSON.stringify(base, null, 2),
    "utf8"
  );
}

cli
  .command("check", "Vérifier un fichier de planning")
  .argument("<file>", "Chemin du fichier à vérifier")
  .action(async ({ args, logger }) => {
    let data;

    try {
      data = await fs.readFile(args.file, "utf8");
    } catch (err) {
      logger.warn(`Impossible de lire le fichier : ${err.message}`);
      return;
    }

    const parser = new PlaParser();
    const fichierValide = parser.parse(data);

    if (fichierValide) {
      logger.info("Le fichier de planning est valide.");
    } else {
      logger.warn(`Le fichier contient ${parser.errorCount} erreur(s).`);
    }
  })
   
    .command("show", "Afficher les rendez-vous d'un planning")
  .argument("<file>", "Chemin du fichier à afficher")
  .action(function({ args, logger }) {
    lirePlanning(args.file, logger, function(parser) {
      if (parser.parsedCreneaux.length === 0) {
        logger.info("Aucun rendez-vous dans ce planning.");
        return;
      }

      parser.parsedCreneaux.forEach(function(creneau) {
        afficherCreneau(creneau, logger);
      });
    });
  })
    
.command("search", "Rechercher dans les rendez-vous d'un planning")
  .argument("<file>", "Chemin du fichier à rechercher")
  .argument("<needle>", "Texte à rechercher")
  .action(function({ args, logger }) {
    lirePlanning(args.file, logger, function(parser) {
      const recherche = args.needle.toLowerCase();
      let nombreResultats = 0;

      parser.parsedCreneaux.forEach(function(creneau) {
        const texte =
          creneau.acteur + " " +
          creneau.jour + " " +
          creneau.nom + " " +
          creneau.adresse + " " +
          creneau.metier;

        if (texte.toLowerCase().indexOf(recherche) !== -1) {
          afficherCreneau(creneau, logger);
          nombreResultats++;
        }
      });

      if (nombreResultats === 0) {
        logger.info("Aucun rendez-vous correspondant.");
      }
    });
  })

.command("group-day", "Afficher les rendez-vous regroupés par jour")
  .argument("<file>", "Chemin du fichier à afficher")
  .action(function({ args, logger }) {
    lirePlanning(args.file, logger, function(parser) {
      const jours = [
        "lundi", "mardi", "mercredi", "jeudi",
        "vendredi", "samedi", "dimanche"
      ];

      jours.forEach(function(jour) {
        logger.info("\n" + jour + " :");

        let nombrePourCeJour = 0;

        parser.parsedCreneaux.forEach(function(creneau) {
          if (creneau.jour === jour) {
            afficherCreneau(creneau, logger);
            nombrePourCeJour++;
          }
        });

        if (nombrePourCeJour === 0) {
          logger.info("Aucun rendez-vous.");
        }
      });
    });
  })

.command("import-dom", "Importer un fichier domicile .pla dans le fichier .json")
.argument("<file>", "Chemin du fichier .pla à importer")
.action(async ({ args, logger }) => {
  try {
    // 1. Importer et analyser le fichier PLA
    const planning = await importerFichierPla(args.file);

    // 2. Enregistrer les données dans le JSON centralisé
    await enregistrerPlanning(planning);

    // 3. Compter les rendez-vous
    let nombreRendezVous = 0;

    JOURS.forEach(jour => {
      nombreRendezVous += planning.planning[jour].length;
    });

    // 4. Afficher la confirmation
    logger.info("Importation réussie !");
    logger.info(
      "Bénéficiaire : " + planning.beneficiaire.nom
    );
    logger.info(
      "Nombre de rendez-vous importés : " + nombreRendezVous
    );
    logger.info(
      "Fichier de destination : " + FICHIER_JSON
    );

  } catch (err) {
    logger.warn("Erreur lors de l'importation : " + err.message);
  }
})

  .command("readme", "Afficher le fichier README.md")
  .action(async ({ logger }) => {
    try {
      const contenu = await fs.readFile("./README.md", "utf8");
      logger.info(contenu);
    } catch (err) {
      logger.warn(`Impossible de lire le README : ${err.message}`);
    }
  });


cli.run(process.argv.slice(2));