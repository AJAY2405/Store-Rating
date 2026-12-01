// Builds a safe ORDER BY clause from a whitelist (never interpolate raw user input).
exports.orderBy = (sortBy, order, allowed, fallback) => {
  const column = allowed[sortBy] || allowed[fallback];
  const dir = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${column} ${dir}, 1 ASC`;
};

// Builds ILIKE filters: filters = [{ column, value }]; returns { where, params }
exports.likeFilters = (filters, startIndex = 1) => {
  const parts = [];
  const params = [];
  filters.forEach(({ column, value }) => {
    if (value) {
      params.push(`%${String(value).trim()}%`);
      parts.push(`${column} ILIKE $${startIndex + params.length - 1}`);
    }
  });
  return { parts, params };
};
