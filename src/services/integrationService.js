const axios = require('axios');

// Creates a GitHub issue automatically for critical/high bugs
exports.createGitHubIssue = async (bug, projectName) => {
  try {
    const response = await axios.post(
      `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues`,
      {
        title: `[${bug.severity.toUpperCase()}] ${bug.title}`,
        body: `## Bug Report\n\n**Project:** ${projectName}\n**Severity:** ${bug.severity}\n**Description:** ${bug.description || 'No description provided'}\n\n*Auto-created by Bug Tracker API*`,
        labels: [bug.severity, 'bug']
      },
      {
        headers: {
          Authorization: `token ${process.env.GITHUB_TOKEN}`,
          Accept: 'application/vnd.github.v3+json'
        }
      }
    );
    console.log('GitHub issue created:', response.data.html_url);
    return response.data.html_url;
  } catch (err) {
    console.error('GitHub integration error:', err.message);
  }
};

// Posts a message to Slack when a critical bug is reported
exports.sendSlackNotification = async (bug, projectName, githubUrl) => {
  try {
    await axios.post(process.env.SLACK_WEBHOOK_URL, {
      text: `🚨 *Critical Bug Reported*`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `🚨 *Critical Bug in ${projectName}*\n*${bug.title}*\n${bug.description || ''}`
          }
        },
        {
          type: 'section',
          fields: [
            { type: 'mrkdwn', text: `*Severity:*\n${bug.severity.toUpperCase()}` },
            { type: 'mrkdwn', text: `*Status:*\n${bug.status}` }
          ]
        },
        githubUrl ? {
          type: 'section',
          text: { type: 'mrkdwn', text: `<${githubUrl}|View GitHub Issue>` }
        } : null
      ].filter(Boolean)
    });
    console.log('Slack notification sent');
  } catch (err) {
    console.error('Slack integration error:', err.message);
  }
};