const Application = require('../models/Application');
const { STATUSES } = require('../models/Application');

// Only these fields can be set by the client; anything else in the body is ignored.
const EDITABLE_FIELDS = ['company', 'role', 'status', 'location', 'jobUrl', 'appliedDate', 'followUpDate', 'notes'];

function pickEditable(body) {
  const data = {};
  for (const key of EDITABLE_FIELDS) {
    if (body[key] !== undefined) data[key] = body[key] === '' ? null : body[key];
  }
  return data;
}

function notFound(res) {
  return res.status(404).json({ error: 'Application not found' });
}

// Escape user text before putting it in a RegExp, so "c++" or "(" don't break the search.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1 },
  followUp: { followUpDate: 1 },
};

// GET /api/applications?status=&search=&sort=
exports.list = async (req, res, next) => {
  try {
    const { status, search, sort = 'newest' } = req.query;
    const filter = {};

    if (status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ error: `Invalid status filter "${status}"` });
      }
      filter.status = status;
    }
    if (search && search.trim()) {
      const re = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ company: re }, { role: re }, { location: re }];
    }

    const apps = await Application.find(filter).sort(SORTS[sort] || SORTS.newest);
    res.json(apps);
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/stats
exports.stats = async (req, res, next) => {
  try {
    const grouped = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const g of grouped) byStatus[g._id] = g.count;

    // Follow-ups due today or earlier, for applications that are still open.
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const followUpsDue = await Application.countDocuments({
      followUpDate: { $lte: endOfToday },
      status: { $in: ['applied', 'interview'] },
    });

    const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
    res.json({ total, byStatus, followUpsDue });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id
exports.getOne = async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return notFound(res);
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// POST /api/applications
exports.create = async (req, res, next) => {
  try {
    const app = await Application.create(pickEditable(req.body));
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
};

// PUT /api/applications/:id  (partial updates allowed)
exports.update = async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return notFound(res);
    // Load, change, then save so the model's validators (including the date check) run.
    app.set(pickEditable(req.body));
    await app.save();
    res.json(app);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/applications/:id
exports.remove = async (req, res, next) => {
  try {
    const app = await Application.findByIdAndDelete(req.params.id);
    if (!app) return notFound(res);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
