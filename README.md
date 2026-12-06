### README - PLA Format (VPF) Parser - Projet GL02

Description : Offer a recursive descent parser implemented in Javascript for reading and processing the PLA Format. This format allows to describe any planing in the format PLA. The files are in text format and should respect the following grammar.

&lt;planning&gt; = '###' WSP &lt;acteur&gt; &lt;eol&gt; &lt;jours&gt; &lt;eol&gt; 48(&lt;creneau&gt; / &lt;creneau_vide&gt;) ';'  
&lt;jours&gt; = 'lundi;mardi;mercredi;jeudi;vendredi;samedi;dimanche'  
&lt;creneau_vide&gt; = 'vide'  
&lt;creneau&gt; = &lt;metier&gt; WSP '('&lt;nom&gt;')' / &lt;nom&gt; WSP '('&lt;adresse&gt;')'  
&lt;acteur&gt; = &lt;nom&gt; WSP '--' WSP (&lt;adresse&gt;/&lt;metier&gt;  
&lt;name&gt; = ALPHA '.' WSP &lt;text&gt;  
&lt;adresse&gt; = 1*DIGIT WSP &lt;text&gt; ',' WSP &lt;text&gt; ',' WSP 5DIGIT WSP &lt;text&gt;  
&lt;metier&gt; = *ALPHA  
&lt;text&gt; = *(ALPHA/DIGIT)  

### Installation

$ npm install

### Utilisation :

$ node caporalCli.js &lt;command&gt; fileToParse [-hts]

&lt;command&gt; : check

-h or --help 	:	 display the program help  
-t or --showTokenize :	 display the tokenization result  
-s or --showSymbols :	 display each step of the analysis  

Optional parameters have to be before the mandatory file parameter.



### Liste des contributeurs
L.GILBERT (lucas.gilbert@utt.fr)  
L.FOUCHER (logan.foucher@utt.fr)  
L.BRAGA (louis.braga@utt.fr)  

