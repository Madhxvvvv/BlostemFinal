export function timer(req, res, next) {
  req.startTime = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - req.startTime;
    console.log(`[${req.method}] ${req.path} → ${res.statusCode} (${ms}ms)`);
  });
  next();
}