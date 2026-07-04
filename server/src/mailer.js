const nodemailer = require("nodemailer");

// Email configuration
const EMAIL_CONFIG = {
  senderEmail: "innersource.portal@hcl-software.com",
  senderPassword: "xktn egbj trbn xhvt", // App password
  recipientEmail: "innersource.portal@hcl-software.com",
};

// Corporate environment email settings
const EMAIL_SETTINGS = {
  connectionTimeout: 10000, // 10 seconds
  socketTimeout: 15000, // 15 seconds
  maxRetries: 2, // Number of retry attempts
  retryDelay: 2000, // Delay between retries in milliseconds
};

// Create transport configuration
const transportConfig = {
  service: "gmail",
  auth: {
    user: EMAIL_CONFIG.senderEmail,
    pass: EMAIL_CONFIG.senderPassword,
  },
  connectionTimeout: EMAIL_SETTINGS.connectionTimeout,
  socketTimeout: EMAIL_SETTINGS.socketTimeout,
  tls: {
    rejectUnauthorized: false,
    ciphers: "SSLv3",
  },
};

// Send acknowledgment to contributor
const sendContributorMail = async (
  name,
  git_username,
  contributorEmail,
  projectName
) => {
  const htmlContent = createContributorMailHtml(
    name,
    git_username,
    contributorEmail,
    projectName
  );
  const ccRecipients = [
    "innersource.portal@hcl-software.com",
    "innersource-portal@hcl-software.com",
    "deepakkumar.ranjan@hcl-software.com",
  ];

  const mailOptions = {
    from: `"InnerSource Portal" <${EMAIL_CONFIG.senderEmail}>`,
    to: contributorEmail,
    cc: ccRecipients.join(", "),
    subject: `Acknowledgment: Access request for ${projectName}`,
    html: htmlContent,
  };
  await sendWithRetries(transportConfig, mailOptions);
  return true;
};

// Send notification to project owner
const sendOwnerMail = async (
  ownerEmail,
  contributorName,
  contributorGitUsername,
  contributorEmail,
  projectName
) => {
  const htmlContent = createOwnerMailHtml(
    contributorName,
    contributorGitUsername,
    contributorEmail,
    projectName
  );

  const ccRecipients = [
    "innersource.portal@hcl-software.com",
    "innersource-portal@hcl-software.com",
    "deepakkumar.ranjan@hcl-software.com",
  ];

  const mailOptions = {
    from: `"InnerSource Portal" <${EMAIL_CONFIG.senderEmail}>`,
    to: ownerEmail,
    cc: ccRecipients.join(", "),
    subject: `New Access Request: ${projectName}`,
    html: htmlContent,
  };
  return await sendWithRetries(transportConfig, mailOptions);
};

module.exports = {
  sendOwnerMail,
  sendContributorMail,
};

async function sendWithRetries(transportConfig, mailOptions) {
  try {
    for (let attempt = 0; attempt <= EMAIL_SETTINGS.maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          console.log(
            `🔄 Retry attempt ${attempt} of ${EMAIL_SETTINGS.maxRetries}...`
          );
          await new Promise((resolve) =>
            setTimeout(resolve, EMAIL_SETTINGS.retryDelay)
          );
        }
        const transporter = nodemailer.createTransport(transportConfig);
        const info = await transporter.sendMail(mailOptions);

        console.log("✅ Email sent successfully:", info.response);
        return true;
      } catch (error) {
        console.error(
          `❌ Error sending email (attempt ${attempt + 1}/${
            EMAIL_SETTINGS.maxRetries + 1
          }):`,
          error.message
        );

        if (attempt === EMAIL_SETTINGS.maxRetries) {
          logDetailedError(error);
          return false;
        }
      }
    }
  } catch (error) {
    console.error("Error in email notification process:", error);
    return false;
  }
}

function logDetailedError(error) {
  if (error.code === "ECONNRESET") {
    console.log("\n⚠️ NETWORK ISSUE DETECTED: Connection reset");
    console.log(
      "This typically happens when your corporate network is blocking Gmail SMTP access."
    );
  } else if (error.code === "EAUTH") {
    console.log("\n⚠️ AUTHENTICATION ERROR: Invalid credentials");
    console.log("Please double-check your email address and app password.");
  }
}

function createOwnerMailHtml(
  contributorName,
  contributorGitUsername,
  contributorEmail,
  projectName
) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>InnerSource Access Request</title>
    <style>
        body {
            font-family: 'Noto Sans', Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            color: #333;
        }
        .email-container {
            max-width: 780px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .header {
            background-color: #15727a;
            color: white;
            padding: 15px;
            border-radius: 5px 5px 0 0;
            text-align: center;
        }
        .content {
            padding: 20px;
            line-height: 1.6;
            font-size: 16px;
        }
        .content .violet-text {
            color: #662d91;
        }
        .footer {
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 13px;
            color: #666;
            text-align: center;
        }
        .highlight {
            display: inline-block;
            background-color: #e8f5f5;
            border: 0px solid #15727a;
            border-radius: 15px;
            padding: 2px 7px;
            font-weight: bold;
            color: #15727a;
            font-size: 14px;
            font-family: monospace;
            cursor: text;
        }
.highlight2 {

       font-weight: bold;
            color: #15727a;
            font-size: 16px;
            font-family: monospace;
            cursor: text;
        }

    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h2>InnerSource Access Request</h2>
        </div>

        <div class="content">
            <p class="violet-text">Greetings!!</p>

            <p>Great news! A new contributor is ready to jump in.</p>

            <p class="highlight2">
                ${contributorName} has requested access to your project “${projectName}” to get started.
            </p>

            <p>
                Please review the request and grant access permissions to the Git User <span class="highlight">${contributorGitUsername}</span>
            </p>

            <p>
                If you need more information, please reach out to  ${contributorName} at <a href="mailto:${contributorEmail}" style="color: #15727a; font-weight: bold; text-decoration: none;">${contributorEmail}</a>
            </p>

            <p class="violet-text">Regards,<br/>Central Engineering Team</p>
        </div>

        <div class="footer">
            <p>This is an automated message from the InnerSource Project Portal.</p>
            <p>© ${new Date().getFullYear()} HCL Software. All rights reserved.</p>
        </div>
    </div>
</body>
</html>

`;
}

function createContributorMailHtml(
  name,
  git_username,
  contributorEmail,
  projectName
) {
  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>InnerSource Access Request</title>
    <style>
        body {
            font-family: 'Noto Sans', Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            color: #333;
        }
        .email-container {
            max-width: 780px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .header {
            background-color: #15727a;
            color: white;
            padding: 15px;
            border-radius: 5px 5px 0 0;
            text-align: center;
        }
        .content {
            padding: 20px;
            line-height: 1.6;
            font-size: 16px;
        }
        .content .violet-text {
            color:  #662d91;
        }
        .footer {
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 13px;
            color: #666;
            text-align: center;
        }
        .highlight {
            font-weight: bold;
            color: #15727a;
            font-size: 16px;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h2>InnerSource Access Request</h2>
        </div>
        <div class="content">
            <p class="violet-text">Hi ${name},</p>
            <p>Welcome aboard!</p>
            <p class="highlight">
                We have received your request to contribute and access the
                <strong>“${projectName}”.</strong>
            </p>
        <p> We are looking over it now and will get back to you soon.</p>

<p class="violet-text">Regards,<br/>Central Engineering Team</p>
        </div>
        <div class="footer">
            <p>This is an automated message from the InnerSource Project Portal.</p>
            <p>© ${new Date().getFullYear()} HCL Software. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;
}
