
console.log(
  "1 : Générer un planning personnalisé par intervenant\n" +
  "2 : Générer un planning personnalisé par bénéficiaire\n" +
  "3 : Exporter au format standard de calendrier\n" +
  "4 : Importer un format standard de calendrier\n" +
  "5 : Visualiser le nombre d'interventions par semaine\n" +
  "6 : Visualiser le nombre d'intervenants par domicile chaque jour pour une semaine"
);

const readline = require("node:readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function demander() {
  rl.question("Entre un nombre ou tape exit : ", (reponse) => {
    if (reponse.trim().toLowerCase() === "exit") {
      rl.close();
      return;
    }

    const nombre = Number.parseInt(reponse, 10);

    if (!Number.isInteger(nombre)) {
      console.log("Entrée invalide : entre un entier ou tape exit.");
    } else {
      switch (nombre) {
        case 1:
          console.log("Vous avez choisi l'option 1");
          break;
        case 2:
          console.log("Vous avez choisi l'option 2");
          break;
        case 3:
          console.log("Vous avez choisi l'option 3");
          break;
        case 4:
          console.log("Vous avez choisi l'option 4");
          break;
        case 5:
          console.log("Vous avez choisi l'option 5");
          break;
        case 6:
          console.log("Vous avez choisi l'option 6");
          break;
        default:
          console.log("Option non acceptée : choisis un nombre de 1 à 6.");
      }
    }

    demander();
  });
}

demander();
