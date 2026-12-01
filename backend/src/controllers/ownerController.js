const db = require('../db');
const { orderBy } = require('../utils');

exports.dashboard = async (req, res) => {
  const storeRes = await db.query(
    `SELECT s.id, s.name, s.address,
            COALESCE(ROUND(AVG(r.rating), 1), 0)::float AS "averageRating",
            COUNT(r.id)::int AS "ratingCount"
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
      WHERE s.owner_id = $1 GROUP BY s.id`,
    [req.user.id]
  );
  const store = storeRes.rows[0];
  if (!store) return res.json({ store: null, raters: [] });
  const sort = orderBy(req.query.sortBy, req.query.order,
    { name: 'u.name', email: 'u.email', rating: 'r.rating', date: 'r.updated_at' }, 'date');
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email, r.rating, r.updated_at AS "ratedAt"
       FROM ratings r JOIN users u ON u.id = r.user_id
      WHERE r.store_id = $1 ${sort}`,
    [store.id]
  );
  res.json({ store, raters: rows });
};
