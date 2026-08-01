const { ValidationError } = require("../utils/errors");

function validate(schema, source = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new ValidationError("Request validation failed", result.error.issues));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = { validate };
