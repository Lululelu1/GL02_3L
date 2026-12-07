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
  });


  .command("readme", "Afficher le fichier README.txt")
  .action(async ({ logger }) => {
    try {
      const contenu = await fs.readFile("./README.txt", "utf8");
      logger.info(contenu);
    } catch (err) {
      logger.warn(`Impossible de lire le README : ${err.message}`);
    }
  });


cli.run(process.argv.slice(2));
