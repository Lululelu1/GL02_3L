### README - Logiciel PlanInfo - Projet GL02

Description : Permet d'importer et exporter des planings, de générer des planings personalisés, de générer des visualisations.  
Les planings importés doivent être en format .pla, et suivre cette grammaire : 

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

En lançant le main.js grâce a Node.js, il sera proposé plusieurs fonctionnalités, que l'on pourra choisir en entrant un numéro.  
Les différentes options sont : 

1 : Générer un planning personnalisé par intervenant  
2 : Générer un planning personnalisé par bénéficiaire  
3 : Exporter au format standard de calendrier  
4 : Importer un format standard de calendrier  
5 : Visualiser le nombre d'interventions par semaine  
6 : Visualiser le nombre d'intervenants par domicile chaque jour pour une semaine


### Liste des contributeurs
L.GILBERT (lucas.gilbert@utt.fr)  
L.FOUCHER (logan.foucher@utt.fr)  
L.BRAGA (louis.braga@utt.fr)  
