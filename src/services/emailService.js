const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  }
});

// Reusable send function
const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html
    });
    console.log(`Email sent to ${to}`);
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// Template: new bug assigned to you
exports.sendBugAssignedEmail = async (assigneeEmail, assigneeName, bug) => {
  await sendEmail({
    to: assigneeEmail,
    subject: `[Bug Tracker] You've been assigned a ${bug.severity} bug`,
    html: `
      <h2>Hi ${assigneeName},</h2>
      <p>A bug has been assigned to you:</p>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="padding:8px;border:1px solid #ddd"><strong>Title</strong></td>
            <td style="padding:8px;border:1px solid #ddd">${bug.title}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd"><strong>Severity</strong></td>
            <td style="padding:8px;border:1px solid #ddd;color:red">${bug.severity.toUpperCase()}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd"><strong>Description</strong></td>
            <td style="padding:8px;border:1px solid #ddd">${bug.description || 'N/A'}</td></tr>
      </table>
      <p>Please log in to review and resolve this bug.</p>
    `
  });
};

// Template: critical bug alert to project owner
exports.sendCriticalBugAlert = async (ownerEmail, ownerName, bug, projectName) => {
  await sendEmail({
    to: ownerEmail,
    subject: `🚨 [Bug Tracker] CRITICAL bug reported in ${projectName}`,
    html: `
      <h2 style="color:red">Critical Bug Alert</h2>
      <p>Hi ${ownerName}, a critical bug was just reported in <strong>${projectName}</strong>:</p>
      <p><strong>${bug.title}</strong></p>
      <p>${bug.description || ''}</p>
      <p>Please log in immediately to assign and resolve this bug.</p>
    `
  });
};

// Template: bug status resolved
exports.sendBugResolvedEmail = async (reporterEmail, reporterName, bug) => {
  await sendEmail({
    to: reporterEmail,
    subject: `✅ [Bug Tracker] Bug resolved: "${bug.title}"`,
    html: `
      <h2>Hi ${reporterName},</h2>
      <p>The bug you reported has been marked as <strong>resolved</strong>:</p>
      <p><strong>${bug.title}</strong></p>
      <p>Thank you for reporting it!</p>
    `
  });
};