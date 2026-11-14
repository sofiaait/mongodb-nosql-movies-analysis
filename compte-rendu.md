# Compte rendu : TP NoSQL et MongoDB

**Cours :** BDA Master 1 iWOCS, Université Le Havre Normandie
**Binôme :** Sofia AIT OUCHEGGOU, Lydia AINOUCHE
**Parties traitées :** A (explorer `movies`) et C (agrégations)

Les requêtes complètes sont dans `partie-a.js` et `partie-c.js`.

## 1. Partie A : explorer la collection `movies`

### A1. Nombre de documents

```js
db.movies.countDocuments({})
```

**Résultat :** 21349 documents.

### A2. Structure d'un document

```js
db.movies.findOne()
```

**Réponse :**
- Champs imbriqués (sous-documents) : `imdb`, `awards`, `tomatoes`
- Tableaux : `genres`, `cast`, `directors`, `writers`, `countries`, `languages`

```js
573a1390f29313caabcd42e8,"{""wins"": 1, ""nominations"": 0, ""text"": ""1 win.""}","[""A.C. Abadie"", ""Gilbert M. 'Broncho Billy' Anderson"", ""George Barnes"", ""Justus D. Barnes""]","[""USA""]","[""Edwin S. Porter""]",Among the earliest existing films in American cinema - notable as the first film that presented a narrative story to tell - it depicts a group of cowboy outlaws who hold up a train and rob the passengers. They are then pursued by a Sheriff's posse. Several scenes have color included - all hand tinted.,"[""Short"", ""Western""]","{""rating"": 7.4, ""votes"": 9847, ""id"": 439}","[""English""]",2015-08-13 00:27:59.177000000,0,"A group of bandits stage a brazen train hold-up, only to find a determined posse hot on their heels.",https://m.media-amazon.com/images/M/MV5BMTU3NjE5NzYtYTYyNS00MDVmLWIwYjgtMmYwYWIxZDYyNzU2XkEyXkFqcGdeQXVyNzQzNzQxNzI@._V1_SY1000_SX677_AL_.jpg,TV-G,1903-12-01T00:00:00.000Z,11,The Great Train Robbery,"{""viewer"": {""rating"": 3.7, ""numReviews"": 2559, ""meter"": 75}, ""fresh"": 6, ""critic"": {""rating"": 7.6, ""numReviews"": 6, ""meter"": 100}, ""rotten"": 0, ""lastUpdated"": {""$date"": ""2015-08-08T19:16:10.000Z""}}",movie,1903
```

Un document MongoDB regroupe en un seul endroit des informations qui seraient réparties sur plusieurs tables en SQL.

### A3. Films de 1994

```js
db.movies.find({ year: 1994 }, { title: 1, year: 1, _id: 0 })
```

**Résultat :** 20 films trouvés (exemples : Anna ot 6 do 18, Backbeat).
**Explication :** le premier argument est le filtre (le `WHERE`), le second la projection (le `SELECT`). `_id: 0` masque l'identifiant.

```js
Anna ot 6 do 18,1994
Backbeat,1994
Belovy,1994
Beyond Bedlam,1994
Bob's Birthday,1994
Deadly Advice,1994
Jeanne la Pucelle II - Les prisons,1994
Johnny One Hundred Pesos,1994
The Return of Jafar,1994
Some Folks Call It a Sling Blade,1994
```

### A4. Drames avec une note imdb supérieure à 8,5

```js
db.movies.find(
  { genres: "Drama", "imdb.rating": { $gt: 8.5 } },
  { title: 1, "imdb.rating": 1, _id: 0 }
).sort({ "imdb.rating": -1 }).limit(10)
```

**Résultat :** le film le mieux noté est Band of Brothers (note 9.6).
**Explication :** `genres` est un tableau, MongoDB teste donc s'il contient `"Drama"`. Pour atteindre un champ d'un sous-document, on utilise la notation pointée : `"imdb.rating"`.

```js
"{""rating"": 9.6}",Band of Brothers
"{""rating"": 9.3}",The Shawshank Redemption
"{""rating"": 9.3}",The Shawshank Redemption
"{""rating"": 9.2}",The Decalogue
"{""rating"": 9.2}",The Godfather
"{""rating"": 9.1}",Pride and Prejudice
"{""rating"": 9.1}",The Godfather: Part II
"{""rating"": 9}",North & South
"{""rating"": 9}",Heart of a Dog
"{""rating"": 9}",The Marathon Family
```

### A5. Films avec un acteur choisi

```js
db.movies.find({ cast: "Tom Hanks" }, { title: 1, year: 1, _id: 0 })
```

**Résultat :** 20 films avec Tom Hanks.
**Explication :** même principe qu'en A4, appliqué au tableau `cast`.

```js
Splash,1984
Nothing in Common,1986
Big,1988
Punchline,1988
The 'Burbs,1989
Turner & Hooch,1989
The Bonfire of the Vanities,1990
A League of Their Own,1992
Philadelphia,1993
Sleepless in Seattle,1993
```

### A6. Films sans champ `plot`

```js
db.movies.find({ plot: { $exists: false } }, { title: 1, _id: 0 })
db.movies.countDocuments({ plot: { $exists: false } })
```

**Résultat :** 1146 films n'ont pas de champ `plot`.
**Explication :** le champ est simplement absent du document, il n'y a pas de valeur `NULL`. C'est la flexibilité du schéma libre.

### A7. Les champs ont-ils toujours le même type ?

```js
db.movies.countDocuments({ year: { $type: "string" } })
db.movies.countDocuments({ "imdb.rating": { $type: "string" } })
```

**Résultat :** `year` est du texte dans 35 films, `imdb.rating` est du texte dans 61 films.
**Réponse :** non, les types ne sont pas toujours les mêmes. MongoDB n'impose aucun type par défaut. C'est le risque du schéma libre : des données incohérentes peuvent apparaître. On peut les éviter avec une validation `$jsonSchema`. Cela justifie le `$match` de la question C2.

---

## 3. Partie C : agrégations

### C1. Nombre de films par genre

```js
db.movies.aggregate([
  { $unwind: "$genres" },
  { $group: { _id: "$genres", nombre: { $sum: 1 } } },
  { $sort: { nombre: -1 } }
])
```

**Résultat :** le genre le plus fréquent est Drama (12385 films), suivi de Comedy et Romance.
**Explication :** `$unwind` produit un document par genre (un film Drama + Crime devient deux documents). `$group` regroupe par genre et compte avec `$sum: 1`. `$sort: -1` trie du plus grand au plus petit.

### C2. Note imdb moyenne par décennie

```js
db.movies.aggregate([
  { $match: { year: { $type: "number" }, "imdb.rating": { $type: "number" } } },
  { $group: {
      _id: { $subtract: ["$year", { $mod: ["$year", 10] }] },
      moyenne: { $avg: "$imdb.rating" },
      nombre: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])
```

**Résultat :**

| Décennie | Note moyenne | Nombre de films |
|---|---|---|
| 1890 | 5.9 | 2 |
| 1900 | 7 | 2 |
| 1920 | 7.235416666666667 | 48 |

**Observation :** la note moyenne évolue au fil des décennies et le nombre aussi.
**Explication :** `$match` écarte les années et notes qui ne sont pas des nombres. La décennie se calcule par année moins le reste de la division par 10 : 1994 − 4 = 1990.

### C3. Les 5 réalisateurs avec le plus de films

```js
db.movies.aggregate([
  { $unwind: "$directors" },
  { $group: { _id: "$directors", nombre: { $sum: 1 } } },
  { $sort: { nombre: -1 } },
  { $limit: 5 }
])
```

**Résultat :**

| Rang | Réalisateur | Nombre de films |
|---|---|---|
| 1 | Woody Allen | 40 |
| 2 | Martin Scorsese | 32 |
| 3 | Takashi Miike | 31 |
| 4 | Steven Spielberg | 29 |
| 5 | John Ford | 29 |

### C4. Les 10 films les plus commentés

```js
db.comments.aggregate([
  { $group: { _id: "$movie_id", nb: { $sum: 1 } } },
  { $sort: { nb: -1 } },
  { $limit: 10 },
  { $lookup: { from: "movies", localField: "_id",
               foreignField: "_id", as: "film" } },
  { $unwind: "$film" },
  { $project: { _id: 0, titre: "$film.title", nb: 1 } }
])
```

**Résultat :** le film le plus commenté est The Taking of Pelham 1 2 3 (161 commentaires).
**Explication :** on part de la collection `comments`. On compte les commentaires par `movie_id`, on garde les 10 premiers, et seulement ensuite on fait le `$lookup` : joindre 10 lignes coûte beaucoup moins cher que joindre toute la collection. `$unwind` déplie le tableau `film` produit par `$lookup`, et `$project` choisit les champs affichés.

### C5. `num_mflix_comments` comparé au nombre réel de commentaires

```js
db.movies.aggregate([
  { $match: { num_mflix_comments: { $gt: 0 } } },
  { $limit: 5 },
  { $lookup: { from: "comments", localField: "_id",
               foreignField: "movie_id", as: "c" } },
  { $project: { _id: 0, title: 1, num_mflix_comments: 1,
                reel: { $size: "$c" } } }
])
```

**Résultat :**

| Film | num_mflix_comments | Nombre réel |
|---|---|---|
| A Corner in Wheat | 1 | 1 |
| Traffic in Souls | 1 | 1 |
| In the Land of the Head Hunters | 1 | 1 |

**Observation :** les deux valeurs identiques pour les films testés.

**Intérêt du champ :** c'est une duplication volontaire (dénormalisation). Le nombre de commentaires d'un film s'obtient en une seule lecture, sans jointure ni comptage, ce qui est plus rapide, surtout sur un cluster réparti.

**Risque :** le compteur peut devenir faux. MongoDB n'a ni clés étrangères ni mise à jour automatique : l'application doit modifier le compteur à chaque ajout ou suppression de commentaire. En cas d'oubli ou de panne entre deux opérations, les deux valeurs divergent.

---