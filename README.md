### README - PLA Format (VPF) Parser - Projet GL02

Description : Offer a recursive descent parser implemented in Javascript for reading and processing the PLA Format. This format allows to describe any planing in the format PLA. The files are in text format and should respect the following grammar.

'<planning> = '###' WSP <acteur> <eol> <jours> <eol> 48(<creneau> / <creneau_vide>) ';'  
<jours> = 'lundi;mardi;mercredi;jeudi;vendredi;samedi;dimanche'  
<creneau_vide> = 'vide'  
<creneau> = <metier> WSP '('<nom>')' / <nom> WSP '('<adresse>')'  
<acteur> = <nom> WSP '--' WSP (<adresse>/<metier>  
<name> = ALPHA '.' WSP <text>  
<adresse> = 1*DIGIT WSP <text> ',' WSP <text> ',' WSP 5DIGIT WSP <text>  
<metier> = *ALPHA  
<text> = *(ALPHA/DIGIT)'  

### Installation

$ npm install

### Utilisation :

$ node caporalCli.js 'command' fileToParse [-hts]

'command' : check

-h or --help 	:	 display the program help  
-t or --showTokenize :	 display the tokenization result  
-s or --showSymbols :	 display each step of the analysis  

Optional parameters have to be before the mandatory file parameter.



### Liste des contributeurs
L.GILBERT (lucas.gilbert@utt.fr)  
L.FOUCHER (logan.foucher@utt.fr)  
L.BRAGA (louis.braga@utt.fr)  

