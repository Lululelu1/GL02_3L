const fs = require("node:fs/promises");
const VpfParser = require("./VpfParser.js");
const cli = require("@caporal/core").default;

function lirePlanning(file, logger, suite) {
  fs.readFile(file, "utf8", function(err, data) {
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
