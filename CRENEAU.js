var ICALENDAR = function(cren, actr, jr, hr, nm, ad, met, inf){
    this.creneau = cren;
    this.acteur = actr;
    this.jour = jr;
    this.heure = hr;
    this.nom = nm;
    this.adresse = ad;
    this.metier = met;
    this.infos = inf;

    let currentDate = new Date();
	this.lastUpdate = currentDate.getDate()+"/"+currentDate.getMonth()+"/"+currentDate.getFullYear();
}









module.exports = ICALENDAR;
