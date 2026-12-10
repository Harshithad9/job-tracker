const { validationResult } = require('express-validator');

// returns the first validation error as a 400 response
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    return res.status(400).json({ message: first.msg, field: first.path });
  }
  next();
};

module.exports = validate;
