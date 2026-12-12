const express = require('express');
const { body } = require('express-validator');
const {
  createApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
  getStats,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const Application = require('../models/Application');

const router = express.Router();

router.use(protect);

const createRules = [
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('role').trim().notEmpty().withMessage('Role is required'),
  body('status').optional().isIn(Application.STATUSES).withMessage('Invalid status'),
  body('jobLink').optional({ values: 'falsy' }).isURL().withMessage('Job link must be a valid URL'),
  body('dateApplied').optional({ values: 'undefined' }).isISO8601().withMessage('Invalid date'),
];

const updateRules = [
  body('company').optional().trim().notEmpty().withMessage('Company cannot be empty'),
  body('role').optional().trim().notEmpty().withMessage('Role cannot be empty'),
  body('status').optional().isIn(Application.STATUSES).withMessage('Invalid status'),
  body('jobLink').optional({ values: 'falsy' }).isURL().withMessage('Job link must be a valid URL'),
  body('dateApplied').optional({ values: 'undefined' }).isISO8601().withMessage('Invalid date'),
];

// /stats has to come before /:id
router.get('/stats', getStats);

router.route('/').get(getApplications).post(createRules, validate, createApplication);

router
  .route('/:id')
  .get(getApplication)
  .put(updateRules, validate, updateApplication)
  .delete(deleteApplication);

module.exports = router;
