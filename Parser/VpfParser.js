var ICALENDAR = require('./ICALENDAR');


// VpfParser

var VpfParser = function(sTokenize, sParsedSymb){
	// The list of POI parsed from the input file.
	this.parsedCreneaux = [];
	this.symb = ["acteur", "creneau", "jour", "metier", "nom", "adresse", "infos"];
	this.jours = [];
    this.acteurNom = "";
    this.acteurMetier = "";
	this.showTokenize = sTokenize;
	this.showParsedSymbols = sParsedSymb;
	this.errorCount = 0;
}

// Parser procedure

// tokenize : tranform the data input into a list
// <eol> = CRLF
VpfParser.prototype.tokenize = function(data){
	var separator = /\r\n|\n|\r/;
	data = data.split(separator);
	data = data.filter(val => val.trim() !== "");
	return data;
}

// parse : analyze data by calling the first non terminal rule of the grammar
VpfParser.prototype.parse = function(data){
    var tData = this.tokenize(data);
    if(this.showTokenize){
        console.log(tData);
    }
    this.listCreneaux(tData);
}

// Parser operand

VpfParser.prototype.errMsg = function(msg, input){
	this.errorCount++;
	console.log("Parsing Error ! on "+input+" -- msg : "+msg);
}

// Read and return a symbol from input
VpfParser.prototype.next = function(input){
	var curS = input.shift();
	if(this.showParsedSymbols){
		console.log(curS);
	}
	return curS
}

// accept : verify if the arg s is part of the language symbols.
VpfParser.prototype.accept = function(s){
	var idx = this.symb.indexOf(s);
	// index 0 exists
	if(idx === -1){
		this.errMsg("symbol "+s+" unknown", [" "]);
		return false;
	}

	return idx;
}



// check : check whether the arg elt is on the head of the list
VpfParser.prototype.check = function(s, input){
	if(this.accept(input[0]) == this.accept(s)){
		return true;	
	}
	return false;
}

// expect : expect the next symbol to be s.
VpfParser.prototype.expect = function(s, input){
	if(s == this.next(input)){
		//console.log("Reckognized! "+s)
		return true;
	}else{
		this.errMsg("symbol "+s+" doesn't match", input);
	}
	return false;
}


// Parser rules

// <planning> = <acteur> <jours> *(<creneau>)
VpfParser.prototype.listCreneaux = function(input){
	this.acteur(input);
	this.joursSemaine(input);
	this.expect("$$", input);
}

// <acteur> = "###" Nom "-->" Métier
VpfParser.prototype.acteur = function(input){

    var curS = this.next(input);

    var matched = curS.match(/^###\s*(.+?)\s*-->\s*(.+)$/);
    if(matched){
        this.acteurNom = matched[1].trim();
        this.acteurMetier = matched[2].trim();

        return true;
    }else{
        return false;
    }

}

// <creneau> = 7 cellules séparées par un ;
VpfParser.prototype.creneau = function(input){

    var curS = this.next(input);
    var cells = curS.split(";");
    for(var i = 0; i < cells.length; i++){

        var content = cells[i].trim();
        if(content.toLowerCase() === "vide" || content === ""){
            continue;
        }
        var args = this.description(content);
        if(args){
            var cren = "Line " + (this.ligneCourante || 1);

            var c = new ICALENDAR(
                cren,
                this.acteurNom,
                this.jours[i],
                "",
                args.nm,
                args.ad,
                this.acteurMetier,
                ""
            );
            this.parsedCreneaux.push(c);
        }
    }
    this.ligneCourante = (this.ligneCourante || 1) + 1;
}

// <optional> = *(<description>)
// <description> = Nom "(" Adresse ")"
VpfParser.prototype.description = function(input){
    var matched = input.match(/^(.+?)\s*\((.+)\)$/);
    if(matched){
        return {
            nm: matched[1].trim(),
            ad: matched[2].trim()
        };
    }else{
        this.errMsg("Invalid description", input);
        return null;
    }
}

module.exports = VpfParser;