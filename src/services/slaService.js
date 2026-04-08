const pool = require('../db');
const emailService = require('./emailService');

exports.setSLADeadline = async (bugId, severity) => {
  const config = await pool.query(
    'SELECT resolution_hours FROM sla_configs WHERE severity = $1', [severity]
  );
  if (!config.rows[0]) return;

  const hours = config.rows[0].resolution_hours;
  await pool.query(
    `UPDATE bugs SET sla_deadline = NOW() + INTERVAL '${hours} hours' WHERE id = $1`,
    [bugId]
  );
};

exports.checkSLABreaches = async () => {
  const breached = await pool.query(
    `SELECT b.*, u.email as assignee_email, u.name as assignee_name,
            p.name as project_name
     FROM bugs b
     LEFT JOIN users u ON b.assigned_to = u.id
     JOIN projects p ON b.project_id = p.id
     WHERE b.sla_deadline < NOW()
       AND b.status NOT IN ('resolved', 'closed')
       AND b.sla_breached = FALSE`
  );

  for (const bug of breached.rows) {
    await pool.query(
      'UPDATE bugs SET sla_breached = TRUE WHERE id = $1', [bug.id]
    );
    if (bug.assignee_email) {
      await emailService.sendEmail({
        to: bug.assignee_email,
        subject: `⚠️ SLA Breached: "${bug.title}"`,
        html: `
          <h2>SLA Deadline Missed</h2>
          <p>Hi ${bug.assignee_name}, the following bug has exceeded its SLA deadline:</p>
          <p><strong>${bug.title}</strong> (${bug.severity}) in ${bug.project_name}</p>
          <p>Please resolve this immediately.</p>
        `
      });
    }
    console.log(`SLA breached for bug #${bug.id}: ${bug.title}`);
  }

  return breached.rows.length;
};