const Application = require('../models/Application');

const FIELDS = ['company', 'role', 'jobLink', 'dateApplied', 'status', 'notes'];

// only copy the fields we allow from the request body
const pickFields = (body) => {
  const data = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined) data[f] = body[f];
  });
  return data;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.createApplication = async (req, res, next) => {
  try {
    const application = await Application.create({
      ...pickFields(req.body),
      user: req.user._id,
    });
    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
};

exports.getApplications = async (req, res, next) => {
  try {
    const { status, search, sort } = req.query;
    const filter = { user: req.user._id };
    const sortOptions = {
      newest: { dateApplied: -1 },
      oldest: { dateApplied: 1 },
      company: { company: 1 },
    };

    if (status) {
      filter.status = status;
    }

    if (typeof search === 'string' && search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ company: regex }, { role: regex }];
    }

    const sortKey = Object.prototype.hasOwnProperty.call(sortOptions, sort) ? sort : 'newest';
    const applications = await Application.find(filter).sort(sortOptions[sortKey]);
    res.json(applications);
  } catch (err) {
    next(err);
  }
};

exports.getApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (err) {
    next(err);
  }
};

exports.updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pickFields(req.body),
      { new: true, runValidators: true }
    );
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (err) {
    next(err);
  }
};

exports.deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json({ message: 'Application deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const result = await Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const stats = { total: 0 };
    Application.STATUSES.forEach((s) => (stats[s] = 0));

    result.forEach((r) => {
      stats[r._id] = r.count;
      stats.total += r.count;
    });

    res.json(stats);
  } catch (err) {
    next(err);
  }
};
