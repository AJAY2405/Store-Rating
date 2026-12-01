const bcrypt = require('bcryptjs');
const db = require('../db');
const { ROLES } = require('../validators');
const { orderBy, likeFilters } = require('../utils');

const USER_SELECT = `
  SELECT u.id, u.name, u.email, u.address, u.role,
    (SELECT ROUND(AVG(r.rating), 1)::float
       FROM stores s JOIN ratings r ON r.store_id = s.id
      WHERE s.owner_id = u.id) AS rating
  FROM users u`;

exports.dashboard = async (req, res) => {
  const { rows } = await db.query(`
    SELECT (SELECT COUNT(*) FROM users)::int   AS "totalUsers",
           (SELECT COUNT(*) FROM stores)::int  AS "totalStores",
           (SELECT COUNT(*) FROM ratings)::int AS "totalRatings"`);
  res.json(rows[0]);
};

exports.listUsers = async (req, res) => {
  const { name, email, address, role, sortBy, order } = req.query;
  const { parts, params } = likeFilters([
    { column: 'u.name', value: name },
    { column: 'u.email', value: email },
    { column: 'u.address', value: address },
  ]);
  if (ROLES.includes(role)) {
    params.push(role);
    parts.push(`u.role = $${params.length}`);
  }
  const where = parts.length ? `WHERE ${parts.join(' AND ')}` : '';
  const sort = orderBy(sortBy, order, { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role::text' }, 'name');
  const { rows } = await db.query(`${USER_SELECT} ${where} ${sort}`, params);
  res.json(rows);
};

exports.getUser = async (req, res) => {
  const { rows } = await db.query(`${USER_SELECT} WHERE u.id = $1`, [Number(req.params.id) || 0]);
  if (!rows[0]) return res.status(404).json({ message: 'User not found' });
  res.json(rows[0]);
};

exports.createUser = async (req, res) => {
  const { name, email, address, password, role } = req.body;
  const { rows } = await db.query(
    `INSERT INTO users (name, email, address, password_hash, role) VALUES ($1,$2,$3,$4,$5)
     RETURNING id, name, email, address, role`,
    [name, email, address, await bcrypt.hash(password, 10), role]
  );
  res.status(201).json(rows[0]);
};

// Store owners who don't own a store yet (used by the "add store" form)
exports.listAvailableOwners = async (req, res) => {
  const { rows } = await db.query(`
    SELECT u.id, u.name, u.email FROM users u
    WHERE u.role = 'owner' AND NOT EXISTS (SELECT 1 FROM stores s WHERE s.owner_id = u.id)
    ORDER BY u.name`);
  res.json(rows);
};

exports.listStores = async (req, res) => {
  const { name, email, address, sortBy, order } = req.query;
  const { parts, params } = likeFilters([
    { column: 's.name', value: name },
    { column: 's.email', value: email },
    { column: 's.address', value: address },
  ]);
  const where = parts.length ? `WHERE ${parts.join(' AND ')}` : '';
  const sort = orderBy(sortBy, order, { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' }, 'name');
  const { rows } = await db.query(
    `SELECT s.id, s.name, s.email, s.address,
            COALESCE(ROUND(AVG(r.rating), 1), 0)::float AS rating
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       ${where} GROUP BY s.id ${sort}`,
    params
  );
  res.json(rows);
};

exports.createStore = async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  if (ownerId) {
    const owner = await db.query(`SELECT 1 FROM users WHERE id = $1 AND role = 'owner'`, [ownerId]);
    if (!owner.rowCount) {
      return res.status(400).json({ message: 'Validation failed', errors: { ownerId: 'Selected user is not a store owner' } });
    }
  }
  const { rows } = await db.query(
    `INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING id, name, email, address`,
    [name, email, address, ownerId || null]
  );
  res.status(201).json(rows[0]);
};
