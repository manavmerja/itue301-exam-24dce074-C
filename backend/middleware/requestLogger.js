// Logs: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
module.exports = (req, res, next) => {
  const start = Date.now();
  // 'finish' fires after the response is sent, so the status code is final
  res.on('finish', () => {
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${Date.now() - start}ms]`);
  });
  next();
};
