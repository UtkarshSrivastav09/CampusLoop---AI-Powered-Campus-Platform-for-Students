/**
 * Parse ?page=&limit= safely.
 * Defaults: page 1, limit 50, hard cap 100 so list endpoints can never
 * be asked to return the whole collection in one response.
 */
export const parsePagination = (query = {}, defaultLimit = 50, maxLimit = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  return { page, limit, skip: (page - 1) * limit };
};

export const paginatedMeta = (total, page, limit) => ({
  total,
  page,
  pages: Math.max(1, Math.ceil(total / limit)),
});
