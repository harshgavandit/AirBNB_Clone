function wrapAsync(fn) {
    return function (req, res, next) {
        const result = fn(req, res, next);
        if (result && typeof result.then === 'function') {
            result.catch(next);
        }
    };
}

module.exports = wrapAsync;