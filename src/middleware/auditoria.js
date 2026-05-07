const auditoria = (req, res, next) => {
  res.on('finish', () => {
    console.log(`[AUDIT] ${req.method} ${req.url} ${res.statusCode} - user: ${req.user?.email || 'anon'}`)
  })
  next()
}

module.exports = auditoria;
