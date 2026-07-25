const ApiError = require('../utils/ApiError');

// Usage: router.post('/route', validate(schema), controller)
// `schema` is a Zod object validating { body, query, params } as needed.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    // .flatten() only groups by the first path segment, so nested errors
    // like body.title all collapse under a useless "body" key. Report the
    // real dotted path instead so the response actually says which field failed.
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(ApiError.badRequest('Validation failed', details));
  }

  // Assign parsed/coerced values back onto the request - this is what turns
  // "8" into 8 and fills in schema defaults like page=1. Previously only
  // `body` was written back, which silently left req.query as raw strings.
  if (result.data.body) req.body = result.data.body;
  if (result.data.query) req.query = result.data.query;
  if (result.data.params) req.params = result.data.params;
  next();
};

module.exports = validate;
