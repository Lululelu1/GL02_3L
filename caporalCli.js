const fs = require("node:fs/promises");
const fsSync = require("node:fs");
const VpfParser = require("./VpfParser.js");
const cli = require("@caporal/core").default;

const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

function lirePlanning(file, logger, suite) {
  fsSync.readFile(file, "utf8", function(err, data) {  
    if (err) {
      logger.warn("Impossible de lire le fichier : " + err.message);
      return;
    }

    const parser = new VpfParser();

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


function estDomicile(parser) {
  return /^\d/.test(parser.acteurContexte);
}


function deuxChiffres(n) {
  if (n < 10) {
    return "0" + n;
  }
  return "" + n;
}


function formatICS(date) {
  return date.getFullYear() + deuxChiffres(date.getMonth() + 1) + deuxChiffres(date.getDate()) +
    "T" + deuxChiffres(date.getHours()) + deuxChiffres(date.getMinutes()) + "00";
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

    const parser = new VpfParser();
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
      JOURS.forEach(function(jour) {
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


  .command("export", "Exporter un planning .pla au format iCalendar (.ics)")
  .argument("<file>", "Chemin du fichier de planning")
  .argument("<destination>", "Chemin du fichier .ics à créer")
  .action(function({ args, logger }) {
    
    const lundi = new Date();
    lundi.setHours(0, 0, 0, 0);
    lundi.setDate(lundi.getDate() + ((8 - lundi.getDay()) % 7 || 7));

    lirePlanning(args.file, logger, function(parser) {
      const lignes = [];
      lignes.push("BEGIN:VCALENDAR");
      lignes.push("VERSION:2.0");

      parser.parsedCreneaux.forEach(function(creneau) {
        const heure = creneau.heure.split(":");
        const jourIndex = JOURS.indexOf(creneau.jour);

        const debut = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + jourIndex,
          Number(heure[0]), Number(heure[1]));
        const fin = new Date(debut.getTime() + 30 * 60000);

        let titre = creneau.nom;
        if (creneau.metier) {
          titre = creneau.metier + " (" + creneau.nom + ")";
        }

        lignes.push("BEGIN:VEVENT");
        lignes.push("DTSTART:" + formatICS(debut));
        lignes.push("DTEND:" + formatICS(fin));
        lignes.push("SUMMARY:" + titre);
        if (creneau.adresse) {
          lignes.push("LOCATION:" + creneau.adresse);
        }
        lignes.push("END:VEVENT");
      });

      lignes.push("END:VCALENDAR");

      try {
        fsSync.writeFileSync(args.destination, lignes.join("\r\n") + "\r\n", "utf8");
        logger.info("Le planning a bien été exporté dans " + args.destination);
      } catch (err) {
        logger.warn("Erreur d'écriture : " + err.message);
      }
    });
  })

  .command("stats", "Nombre de créneaux par jour (domiciles d'un dossier)")
  .argument("<dossier>", "Dossier contenant les plannings .pla")
  .argument("[type]", "Type d'intervention (Ménage, Infirmière...) ou tout", { default: "tout" })
  .action(function({ args, logger }) {
    let fichiers;
    try {
      fichiers = fsSync.readdirSync(args.dossier);
    } catch (err) {
      logger.warn("Impossible de lire le dossier : " + err.message);
      return;
    }

    const compte = [0, 0, 0, 0, 0, 0, 0];
    let total = 0;

    fichiers.forEach(function(nomFichier) {
      if (!nomFichier.endsWith(".pla")) {
        return;
      }

      const parser = new VpfParser();
      const data = fsSync.readFileSync(args.dossier + "/" + nomFichier, "utf8");

      if (!parser.parse(data) || !estDomicile(parser)) {
        return;
      }

      parser.parsedCreneaux.forEach(function(creneau) {
        if (args.type === "tout" || creneau.metier.toLowerCase() === args.type.toLowerCase()) {
          compte[JOURS.indexOf(creneau.jour)]++;
          total++;
        }
      });
    });

    if (total === 0) {
      logger.info("Aucune intervention pour le type sélectionné, veuillez changer de type d'intervention.");
      return;
    }

    JOURS.forEach(function(jour, k) {
      logger.info(jour.padEnd(9) + "█".repeat(compte[k]) + " " + compte[k]);
    });
    logger.info("Total : " + total);
  })

  .command("jours", "Nombre d'intervenants par jour pour un domicile")
  .argument("<file>", "Chemin du planning du domicile")
  .action(function({ args, logger }) {
    lirePlanning(args.file, logger, function(parser) {
      if (!estDomicile(parser)) {
        logger.warn("Ce fichier est un planning d'intervenant, pas de domicile.");
        return;
      }

      let total = 0;

      JOURS.forEach(function(jour) {
        const noms = [];

        parser.parsedCreneaux.forEach(function(creneau) {
          if (creneau.jour === jour && noms.indexOf(creneau.nom) === -1) {
            noms.push(creneau.nom);
          }
        });

        total += noms.length;
        logger.info(jour.padEnd(9) + "█".repeat(noms.length) + " " + noms.length);
      });

      if (total === 0) {
        logger.info("Aucune intervention sur cette semaine.");
      }
    });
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
