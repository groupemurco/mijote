# Mijoté

**[Ouvrir Mijoté](https://groupemurco.github.io/mijote/)**

Planifie tes soupers, cuisine étape par étape et regroupe ton épicerie par rayon. Tes choix restent dans le navigateur de cet appareil.

## Planifier

Combine une protéine et un féculent ou touche **Pas à pas illustrés**. Les déclinaisons par protéine sont désactivées par défaut dans Explorer. Télécharge le PDF depuis Épicerie pour conserver les quantités à acheter et à utiliser.

1. Ajuste les portions, puis ouvre **Mes protéines** pour choisir le nombre de repas.
2. Ajoute des plats ou utilise **Compléter ma semaine**. Le calcul favorise les ingrédients partagés et les formats économiques. Retire une recette depuis **Mon menu**.
3. Dans **Épicerie**, coche ce que tu as déjà, ajuste les prix par format et partage les achats restants.
4. Dans **Mon menu**, ouvre **Cuisiner** pour afficher les étapes.

## Catalogue

Les quatre collections de 100 plats se trouvent dans Explorer. Les instructions associent des techniques de base communes à une préparation propre à chaque plat. Les liens d’inspiration renvoient à des plats apparentés, dont la version originale peut différer.

Les 2 916 fiches intégrées et leurs illustrations ont été générées avec l’aide de l’IA. Le catalogue comprend 816 fiches individuelles, dont 6 avec cinq étapes illustrées, et 100 préparations déclinées pour 21 protéines avec leur cuisson et leur assaisonnement. Les images illustratives peuvent différer du résultat. Les recettes couvrent plusieurs traditions culinaires et n’ont pas été testées en cuisine. Les prix en dollars canadiens sont indicatifs. Vérifie les allergènes et les [températures de cuisson](https://www.canada.ca/fr/sante-canada/services/conseils-generaux-salubrite/temperatures-securitaires-cuisson-interne.html).

Le répertoire Web contient des liens externes, dont des intitulés dérivés des adresses. La disponibilité des pages peut changer. Les photos et les instructions des éditeurs restent sur leurs sites. Pour intégrer une recette externe, enregistre le lien et vérifie les quantités, les unités et les formats dans ton carnet.

Les 400 titres fournis sont classés par protéine et numérotés de 1 à 100. Les étapes utilisent des illustrations de technique partagées. Le comparateur interroge [épiceries.ca](https://www.epiceries.ca/developers) sur demande. Valider prix, format, succursale et produit avant d’acheter. Les articles ne sont pas transférés automatiquement.

## Développement

Site statique servi depuis la racine de main sur GitHub Pages. Les fiches se trouvent dans index.html, recettes.js et cuisine.js, les liens dans liens.js et la logique dans index.html. Le service worker sw.js conserve les ressources locales. Modifie sa version à chaque mise à jour des fichiers en cache.