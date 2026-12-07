
var CRENEAU = function(cren, actr, jr, hr, nm, ad, met, inf){
    this.creneau = cren;
    this.acteur = actr;
    this.jour = jr;
    this.heure = Math.floor(hr / 2) + ":" + (hr % 2 === 0 ? "00" : "30");
    this.nom = nm;
    this.adresse = ad;
    this.metier = met;
    this.infos = inf;

    let currentDate = new Date();
    this.lastUpdate = currentDate.getDate()+"/"+(currentDate.getMonth()+1)+"/"+currentDate.getFullYear();
}

module.exports = CRENEAU;
