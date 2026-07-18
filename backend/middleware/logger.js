// 4.4 add request logging middleware: method, url, timestamp, response time in ms
function logger(req, res, next){
    const start = Date.now();

    // 'finish' event is emitted when the response is sent
    res.on('finish', () => {
        const duration = Date.now() - start;
        const timestamp = new Date().toISOString();
        console.log(`${timestamp} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    });
    next(); // pass control to the next middleware or route handler
}

module.exports = logger;