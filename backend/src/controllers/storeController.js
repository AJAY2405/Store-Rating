const db = require('../db');
const { orderBy, likeFilters } = require('../utils');

exports.listStores = async (req, res) => {
  const { name, address, sortBy, order } = req.query;
  const { parts, params } = likeFilters(
    [{ column: 's.name', value: name }, { column: 's.address', value: address }],
    2
  );
  const where = parts.length ? `WHERE ${parts.join(' AND ')}` : '';
  const sort = orderBy(sortBy, order, { name: 's.name', address: 's.address', overallRating: '"overallRating"', myRating: '"myRating"' }, 'name');
  const { rows } = await db.query(
    `SELECT s.id, s.name, s.address,
            COALESCE(ROUND(AVG(r.rating), 1), 0)::float AS "overallRating",
            COUNT(r.id)::int AS "ratingCount",
            MAX(CASE WHEN r.user_id = $1 THEN r.rating END) AS "myRating"
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       ${where} GROUP BY s.id ${sort}`,
    [req.user.id, ...params]
  );
  res.json(rows);
};

exports.submitRating = async (req, res) => {
  const storeId = Number(req.params.id);
  const store = await db.query('SELECT 1 FROM stores WHERE id = $1', [storeId]);
  if (!store.rowCount) return res.status(404).json({ message: 'Store not found' });
  await db.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,$3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating, updated_at = now()`,
    [req.user.id, storeId, req.body.rating]
  );
  res.json({ message: 'Rating saved' });
};
