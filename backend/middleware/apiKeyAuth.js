module.exports = function apiKeyAuth(req, res, next) {
  const headerKey = req.headers['x-api-key'] || req.headers['x-apiKey'] || req.headers['x-apikey'];
  const envKey = process.env.PUBLIC_API_KEY || '';
  if (!envKey) {
    return res.status(503).json({ error: 'Public API is not configured' });
  }
  if (!headerKey || headerKey !== envKey) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }
  next();
}


