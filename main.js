const readline = require("node:readline");
const path = require("node:path");
const { spawn } = require("node:child_process");

console.log(
  "1 : Générer un planning personnalisé par intervenant\n" +
  "2 : Générer un planning personnalisé par bénéficiaire\n" +
  "3 : Exporter au format standard de calendrier\n" +
  "4 : Visualiser le nombre d'interventions par semaine\n" +
  "5 : Visualiser le nombre d'intervenants par domicile chaque jour pour une semaine"
);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function poser(question) {
  return new Promise(function(resolve) {
    rl.question(question, function(reponse) {
      resolve(reponse.trim().replace(/^["']|["']$/g, ""));
    });
  });
}


function lancer(args) {
  return new Promise(function(resolve) {
    const enfant = spawn(
      process.execPath,
      [path.join(__dirname, "caporalCli.js"), ...args],
      { stdio: "inherit" }
    );
    enfant.on("close", resolve);
  });
}

async function demander() {
  while (true) {
    const reponse = await poser("Entre un nombre ou tape exit : ");

    if (reponse.toLowerCase() === "exit") {
      rl.close();
      return;
    }

    if (!/^\d+$/.test(reponse)) {
      console.log("Entrée invalide : entre un entier ou tape exit.");
      continue;
    }

    switch (Number(reponse)) {
      case 1: {
        const fichier = await poser("Fichier de planning de l'intervenant : ");
        await lancer(["show", fichier]);
        break;
      }
      case 2: {
        const fichier = await poser("Fichier de planning du bénéficiaire : ");
        await lancer(["show", fichier]);
        break;
      }
      case 3: {
        const fichier = await poser("Fichier de planning à exporter : ");
        const destination = await poser("Fichier .ics à créer : ");
        await lancer(["export", fichier, destination]);
        break;
      }
      case 4: {
        const dossier = await poser("Dossier contenant les plannings : ");
        const type = await poser("Type d'intervention (Entrée = tout) : ");
        await lancer(["stats", dossier, type || "tout"]);
        break;
      }
      case 5: {
        const fichier = await poser("Fichier de planning du domicile : ");
        await lancer(["jours", fichier]);
        break;
      }
      default:
        console.log("Option non acceptée : choisis un nombre de 1 à 5.");
    }
  }
}

demander();
