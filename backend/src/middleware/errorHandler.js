const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  // invalid ObjectId in the url
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)[0].message;
    return res.status(400).json({ message });
  }

  // duplicate email
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
};

module.exports = { notFound, errorHandler };
