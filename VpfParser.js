var CRENEAU = require("./CRENEAU.js")

var VpfParser = function() {
	this.parsedCreneaux = [];
	this.errors = [];
	this.errorCount = 0;
	this.acteurNom = "";
	this.acteurContexte = "";
	this.jours = [];
};

VpfParser.prototype.tokenize = function(data) {
	var lignes = data.split(/\r\n|\n|\r/);

	while (lignes.length > 0 && lignes[lignes.length - 1].trim() === "") {
		lignes.pop();
	}

	return lignes;
};

VpfParser.prototype.parse = function(data) {
	this.parsedCreneaux = [];
	this.errors = [];
	this.errorCount = 0;

	var lignes = this.tokenize(data);

	if (lignes.length < 2) {
		this.erreur("Le fichier est incomplet.");
		return false;
	}

	this.parseActeur(lignes[0]);
	this.parseJours(lignes[1]);

	var lignesCreneaux = lignes.slice(2);

	if (lignesCreneaux.length !== 48) {
		this.erreur(
			"48 lignes de créneaux attendues, " +
			lignesCreneaux.length + " trouvée(s)."
		);
	}

	lignesCreneaux.forEach((ligne, index) => {
		this.parseCreneau(ligne, index);
	});

	return this.errorCount === 0;
};

VpfParser.prototype.parseActeur = function(ligne) {
	var resultat = ligne.match(/^###\s*(.+?)\s+--\s+(.+)$/);

	if (!resultat) {
		this.erreur("En-tête invalide : " + ligne);
		return;
	}

	this.acteurNom = resultat[1].trim();
	this.acteurContexte = resultat[2].trim();
};

VpfParser.prototype.parseJours = function(ligne) {
	var joursAttendues = [
		"lundi", "mardi", "mercredi", "jeudi",
		"vendredi", "samedi", "dimanche"
	];

	this.jours = ligne.split(";").map(jour => jour.trim().toLowerCase());


	if (this.jours.length === 8 && this.jours[7] === "") {
		this.jours.pop();
	}

	if (JSON.stringify(this.jours) !== JSON.stringify(joursAttendues)) {
		this.erreur("La ligne des jours est invalide.");
	}
};

VpfParser.prototype.parseCreneau = function(ligne, index) {
	var cellules = ligne.split(";").map(cellule => cellule.trim());


	if (cellules.length === 8 && cellules[7] === "") {
		cellules.pop();
	}

	if (cellules.length !== 7) {
		this.erreur("Ligne " + (index + 3) + " : 7 cellules attendues.");
		return;
	}

	cellules.forEach((contenu, indexJour) => {
		if (contenu === "" || contenu.toLowerCase() === "vide") {
			return;
		}

		var description = contenu.match(/^(.+?)\s*\((.+)\)$/);

		if (!description) {
			this.erreur("Description invalide : " + contenu);
			return;
		}

		var avantParentheses = description[1].trim();
		var entreParentheses = description[2].trim();
		var estAdresse = /\d|,/.test(entreParentheses);

		var creneau = new Creneau(
			"Ligne " + (index + 3),
			this.acteurNom,
			this.jours[indexJour],
			index,
			estAdresse ? avantParentheses : entreParentheses,
			estAdresse ? entreParentheses : "",
			estAdresse ? "" : avantParentheses,
			""
		);

		this.parsedCreneaux.push(creneau);
	});
};

VpfParser.prototype.erreur = function(message) {
	this.errors.push(message);
	this.errorCount++;
	console.log("Erreur de parsing : " + message);
};

module.exports = VpfParser;
