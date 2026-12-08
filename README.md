### README - Logiciel PlanInfo - Projet GL02

Description : Permet d'importer et exporter des planings, de générer des planings personalisés, de générer des visualisations.  
Les planings importés doivent être en format .pla, et suivre cette grammaire :

<planning> = '###' WSP <acteur> <eol> <jours> <eol> 48(<creneau> / <creneau\_vide>) ';'  
<jours> = 'lundi;mardi;mercredi;jeudi;vendredi;samedi;dimanche'  
<creneau\_vide> = 'vide'  
<creneau> = <metier> WSP '('<nom>')' / <nom> WSP '('<adresse>')'  
<acteur> = <nom> WSP '--' WSP (<adresse>/<metier>  
<name> = ALPHA '.' WSP <text>  
<adresse> = 1\*DIGIT WSP <text> ',' WSP <text> ',' WSP 5DIGIT WSP <text>  
<metier> = \*ALPHA  
<text> = \*(ALPHA/DIGIT)

### Installation

$ npm install

### Utilisation :

En lançant le main.js grâce a Node.js, il sera proposé plusieurs fonctionnalités, que l'on pourra choisir en entrant un numéro.  
Les différentes options sont :


1 : Générer un planning personnalisé par intervenant  
2 : Générer un planning personnalisé par bénéficiaire  
3 : Exporter au format standard de calendrier  
4 : Visualiser le nombre d'interventions par semaine  
5 : Visualiser le nombre d'intervenants par domicile chaque jour pour une semaine



### Liste des contributeurs

L.GILBERT (lucas.gilbert@utt.fr)  
L.FOUCHER (logan.foucher@utt.fr)  
L.BRAGA (louis.braga@utt.fr)

