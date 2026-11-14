use sample_mflix

// A1 : nombre de documents
db.movies.countDocuments({})

// A2 : un seul document
// Sous-documents : imdb, awards, tomatoes
// Tableaux : genres, cast, directors, writers, countries, languages
db.movies.findOne()

// A3 : films de 1994, titre et année seulement
db.movies.find({ year: 1994 }, { title: 1, year: 1, _id: 0 })

// A4 : drames avec une note imdb > 8,5, top 10
db.movies.find(
  { genres: "Drama", "imdb.rating": { $gt: 8.5 } },
  { title: 1, "imdb.rating": 1, _id: 0 }
).sort({ "imdb.rating": -1 }).limit(10)

// A5 : films avec Tom Hanks dans la distribution (tableau cast)
db.movies.find({ cast: "Tom Hanks" }, { title: 1, year: 1, _id: 0 })

// A6 : films sans champ plot
db.movies.find({ plot: { $exists: false } }, { title: 1, _id: 0 })
db.movies.countDocuments({ plot: { $exists: false } })

// A7 : les champs ont-ils toujours le même type ? NON
db.movies.countDocuments({ year: { $type: "string" } })
db.movies.countDocuments({ "imdb.rating": { $type: "string" } })
db.movies.find({ year: { $type: "string" } }, { title: 1, year: 1 }).limit(5)