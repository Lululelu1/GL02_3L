# README

## Projet GL02 - Logiciel PlanInfo

### Description
Ce logiciel a été conçu en suivant le cahier des charges fourni par le groupe PTCMS (Contributeurs : T. Balez, C. Baudy, P. Dubois).
Il s'inscrit dans l'objectif de l'entreprise Adom de créer un nouveau logiciel de traitement des plannings de ses employés dans un format standard.
Ce logiciel nommé PlanInfo est capable de générer un planning personnalisé par intervenant et par bénéficiaire, d'exporter au format standard un calendrier et de visualiser le nombre d'intervenants par semaine ou par domicile.
Les données entrées dans le logiciel doivent suivre la grammaire suivante :

&lt;planning&gt; = '###' WSP &lt;acteur&gt; &lt;eol&gt; &lt;jours&gt; &lt;eol&gt; 48(&lt;creneau&gt; / &lt;creneau_vide&gt;) ';'  
&lt;jours&gt; = 'lundi;mardi;mercredi;jeudi;vendredi;samedi;dimanche'  
&lt;creneau_vide&gt; = 'vide'  
&lt;creneau&gt; = &lt;metier&gt; WSP '('&lt;nom&gt;')' / &lt;nom&gt; WSP '('&lt;adresse&gt;')'  
&lt;acteur&gt; = &lt;nom&gt; WSP '--' WSP (&lt;adresse&gt;/&lt;metier&gt);  
&lt;name&gt; = ALPHA '.' WSP &lt;text&gt;  
&lt;adresse&gt; = 1*DIGIT WSP &lt;text&gt; ',' WSP &lt;text&gt; ',' WSP 5DIGIT WSP &lt;text&gt;  
&lt;metier&gt; = *ALPHA  
&lt;text&gt; = *(ALPHA/DIGIT)  

---

### Données utilisées

Pour présenter ce logiciel, des données sont fournies à titre d'exemple. Elles sont stockées dans le dossier /Plannings/ de l'application. 
Chaque fichier est composé ainsi : 
S`numéro des semaines concernées`\_`bénéficiaire ou intervenant`\_`Nom` `.pla`.

Par exemple, le fichier S1_19_Dom_Alberti.pla correspond au planning des semaines 1 à 19 du bénéficiaire Alberti.

Voici la liste exhaustive des données présentes dans l'application :

+ S1_19_Dom_Alberti.pla
+ S20_Dom_Alberti.pla
+ S21_52_Dom_Alberti.pla
+ S1_19_Int_Gros.pla
+ S20_Int_Gross.pla
+ S21_52_Int_Gross.pla

---

### Installation
Il faut nécessairement télécharger toutes les dépendances nécessaires au bon fonctionnement de l'application. Pour cela, ouvrez votre invite de commande Bash shell, placez vous dans la racine du projet et écrivez cette commande :

> $ npm install

### Utilisation

Une fois les dépendances installées, utilisez cette commande pour lancer le logiciel grâce à Node.js :

> $ node main.js

Une fois le logiciel lancé, vous aurez 5 choix pour les 5 fonctionnalités présentes actuellement, dont voici la liste :

1. Générer un planning personnalisé par intervenant  
2. Générer un planning personnalisé par bénéficiaire  
3. Exporter au format standard de calendrier  
4. Visualiser le nombre d'interventions par semaine  
5. Visualiser le nombre d'intervenants par domicile chaque jour pour une semaine

---

### Liste des contributeurs
#### Groupe 3L
L.GILBERT <lucas.gilbert@utt.fr>  
L.FOUCHER <logan.foucher@utt.fr>  
L.BRAGA <louis.braga@utt.fr>  
