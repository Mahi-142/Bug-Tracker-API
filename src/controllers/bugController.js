const pool = require('../db');

// GET /projects/:projectId/bugs
exports.getBugs = async (req, res) => {
  try {
    const project_id = parseInt(req.params.projectId);
    if (isNaN(project_id)) return res.status(400).json({ error: 'Invalid project ID' });

    const result = await pool.query(
      'SELECT * FROM bugs WHERE project_id = $1',
      [project_id]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /projects/:projectId/bugs/:bugId
exports.getBugById = async (req, res) => {
  try {
    const bug_id = parseInt(req.params.bugId);
    if (isNaN(bug_id)) return res.status(400).json({ error: 'Invalid bug ID' });

    const result = await pool.query('SELECT * FROM bugs WHERE id = $1', [bug_id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bug not found' });

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /projects/:projectId/bugs
exports.createBug = async (req, res) => {
  try {
    const project_id = parseInt(req.params.projectId);
    if (isNaN(project_id)) return res.status(400).json({ error: 'Invalid project ID' });

    const { title, description, severity, assigned_to, created_by } = req.body;

    // Validate severity against your DB CHECK constraint
    const validSeverities = ['low', 'medium', 'high', 'critical'];
    if (severity && !validSeverities.includes(severity)) {
      return res.status(400).json({ error: `Severity must be one of: ${validSeverities.join(', ')}` });
    }

    if (!title) return res.status(400).json({ error: 'Title is required' });

    const result = await pool.query(
      `INSERT INTO bugs (title, description, severity, project_id, assigned_to, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description || null, severity || null, project_id, assigned_to || null, created_by || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /projects/:projectId/bugs/:bugId
exports.updateBug = async (req, res) => {
  try {
    const bug_id = parseInt(req.params.bugId);
    if (isNaN(bug_id)) return res.status(400).json({ error: 'Invalid bug ID' });

    const { title, description, severity, status, assigned_to } = req.body;

    const validSeverities = ['low', 'medium', 'high', 'critical'];
    if (severity && !validSeverities.includes(severity)) {
      return res.status(400).json({ error: `Severity must be one of: ${validSeverities.join(', ')}` });
    }

    const result = await pool.query(
      `UPDATE bugs SET
        title       = COALESCE($1, title),
        description = COALESCE($2, description),
        severity    = COALESCE($3, severity),
        status      = COALESCE($4, status),
        assigned_to = COALESCE($5, assigned_to)
       WHERE id = $6
       RETURNING *`,
      [title || null, description || null, severity || null, status || null, assigned_to || null, bug_id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bug not found' });

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /projects/:projectId/bugs/:bugId
exports.deleteBug = async (req, res) => {
  try {
    const bug_id = parseInt(req.params.bugId);
    if (isNaN(bug_id)) return res.status(400).json({ error: 'Invalid bug ID' });

    const result = await pool.query('DELETE FROM bugs WHERE id = $1 RETURNING *', [bug_id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bug not found' });

    res.status(200).json({ message: 'Bug deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /projects/:projectId/bugs/summary
exports.getBugSummary = async (req, res) => {
  try {
    const project_id = parseInt(req.params.projectId);
    if (isNaN(project_id)) return res.status(400).json({ error: 'Invalid project ID' });

    const result = await pool.query(
      `SELECT severity, status, COUNT(*) as count
       FROM bugs WHERE project_id = $1
       GROUP BY severity, status`,
      [project_id]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /projects/:projectId/bugs/:bugId/logs
exports.getBugLogs = async (req, res) => {
  try {
    const bug_id = parseInt(req.params.bugId);
    if (isNaN(bug_id)) return res.status(400).json({ error: 'Invalid bug ID' });

    // Adjust query to your actual logs table if you have one
    res.status(200).json({ bug_id, logs: [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /projects/:projectId/bugs/sla-breached
exports.getSLABreachedBugs = async (req, res) => {
  try {
    const project_id = parseInt(req.params.projectId);
    if (isNaN(project_id)) return res.status(400).json({ error: 'Invalid project ID' });

    // Bugs open for more than 7 days = SLA breached
    const result = await pool.query(
      `SELECT * FROM bugs
       WHERE project_id = $1
       AND status = 'open'
       AND created_at < NOW() - INTERVAL '7 days'`,
      [project_id]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};