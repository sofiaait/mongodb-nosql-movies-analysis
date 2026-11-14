use sample_mflix

// ===== PARTIE C : agrégations =====

// C1 : nombre de films par genre, du plus fréquent au moins fréquent
db.movies.aggregate([
  { $unwind: "$genres" },
  { $group: { _id: "$genres", nombre: { $sum: 1 } } },
  { $sort: { nombre: -1 } }
])

// C2 : note imdb moyenne par décennie
db.movies.aggregate([
  { $match: { year: { $type: "number" }, "imdb.rating": { $type: "number" } } },
  { $group: {
      _id: { $subtract: ["$year", { $mod: ["$year", 10] }] },
      moyenne: { $avg: "$imdb.rating" },
      nombre: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])

// C3 : les 5 réalisateurs avec le plus de films
db.movies.aggregate([
  { $unwind: "$directors" },
  { $group: { _id: "$directors", nombre: { $sum: 1 } } },
  { $sort: { nombre: -1 } },
  { $limit: 5 }
])

// C4 : les 10 films les plus commentés, avec leur titre
db.comments.aggregate([
  { $group: { _id: "$movie_id", nb: { $sum: 1 } } },
  { $sort: { nb: -1 } },
  { $limit: 10 },
  { $lookup: { from: "movies", localField: "_id",
               foreignField: "_id", as: "film" } },
  { $unwind: "$film" },
  { $project: { _id: 0, titre: "$film.title", nb: 1 } }
])

// C5 : num_mflix_comments comparé au nombre réel de commentaires
db.movies.aggregate([
  { $match: { num_mflix_comments: { $gt: 0 } } },
  { $limit: 5 },
  { $lookup: { from: "comments", localField: "_id",
               foreignField: "movie_id", as: "c" } },
  { $project: { _id: 0, title: 1, num_mflix_comments: 1,
                reel: { $size: "$c" } } }
])