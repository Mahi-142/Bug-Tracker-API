const express = require('express');
const router = express.Router({ mergeParams: true }); // ✅ needed to access :projectId
const authMiddleware = require('../middleware/auth');  // ✅ removed .default — that was the bug
const {
  getBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug,
  getBugSummary,
  getBugLogs,
  getSLABreachedBugs
} = require('../controllers/bugController');

router.get('/',             authMiddleware, getBugs);
router.get('/summary',      authMiddleware, getBugSummary);
router.get('/sla-breached', authMiddleware, getSLABreachedBugs);
router.post('/',            authMiddleware, createBug);
router.get('/:bugId',       authMiddleware, getBugById);
router.put('/:bugId',       authMiddleware, updateBug);
router.delete('/:bugId',    authMiddleware, deleteBug);
router.get('/:bugId/logs',  authMiddleware, getBugLogs);

module.exports = router;