/**
 * Email Notification Module
 * Handles sending access request emails for InnerSource projects
 */

const nodemailer = require("nodemailer");

// Email configuration
const EMAIL_CONFIG = {
  senderEmail: "innersource.portal@hcl-software.com",
  senderPassword: "xktn egbj trbn xhvt", // App password
  recipientEmail: "innersource.portal@hcl-software.com"
};

// Corporate environment email settings
const EMAIL_SETTINGS = {
  connectionTimeout: 10000,  // 10 seconds
  socketTimeout: 15000,      // 15 seconds
  maxRetries: 2,             // Number of retry attempts
  retryDelay: 2000,          // Delay between retries in milliseconds
};

/**
 * Sends an email notification for access requests
 * @param {Object} formData - Form data for the access request
 * @returns {Promise<boolean>} - Success status of the email sending operation
 */
async function sendEmailNotification(formData) {
  console.log("Access request data received:", formData);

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
      ciphers: 'SSLv3'
    }
  };

  // Format the email with proper HTML structure
  const htmlContent = createHtmlContent(formData);
  const plainText = createPlainTextContent(formData);
  
  // Define CC recipients
  const ccRecipients = ['innersource.portal@hcl-software.com', 'innersource-portal@hcl-software.com'];
  
  // Set recipient - either owner_id or default recipient if owner_id is not available
  const recipient = formData.owner_id || EMAIL_CONFIG.recipientEmail;

  const mailOptions = {
    from: `"InnerSource Portal" <${EMAIL_CONFIG.senderEmail}>`,
    to: recipient,
    cc: ccRecipients.join(', '),
    subject: `InnerSource Access Request: ${formData.projectContribution}`,
    html: htmlContent,
    text: plainText,
  };

  return await sendWithRetries(transportConfig, mailOptions);
}

/**
 * Creates HTML email content
 * @param {Object} formData - Form data for the access request
 * @returns {string} - HTML content
 */
function createHtmlContent(formData) {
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
      max-width: 600px;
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
    }
    .footer {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      font-size: 14px;
      color: #666;
    }
    .highlight {
      font-weight: bold;
      color: #15727a;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <h2>InnerSource Access Request</h2>
    </div>
    <div class="content">
      <p>Hello,</p>
      <p>A new access request has been submitted for an InnerSource project:</p>
      <p><b>Employee Name:</b> ${formData.employeeName}</p>
      <p><b>Project Requested:</b> ${formData.projectContribution}</p>
      <p><b>HCL Email:</b> ${formData.hclEmail}</p>
      <p><b>Base Location:</b> ${formData.baseLocation || 'Not specified'}</p>
      <p><b>Primary Skills:</b> ${formData.primarySkills}</p>
      <p><b>Secondary Skills:</b> ${formData.secondarySkills || 'Not specified'}</p>
      <p><b>Weekly Commitment:</b> ${formData.weeklyHours || 'Not specified'} hours</p>
      <p><b>Project Owner ID:</b> ${formData.owner_id}</p>
      <p class="highlight">Kindly provide "${formData.employeeName}" access to project "${formData.projectContribution}" for contribution.</p>
      <p>Thank you for supporting the InnerSource initiative!</p>
    </div>
    <div class="footer">
      <p>This is an automated message from the InnerSource Project Portal.</p>
      <p>© ${new Date().getFullYear()} HCL Software. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Creates plain text email content
 * @param {Object} formData - Form data for the access request
 * @returns {string} - Plain text content
 */
function createPlainTextContent(formData) {
  return `
InnerSource Access Request

A new access request has been submitted for an InnerSource project:

Employee Name: ${formData.employeeName}
Project Requested: ${formData.projectContribution}
HCL Email: ${formData.hclEmail}
Base Location: ${formData.baseLocation || 'Not specified'}
Primary Skills: ${formData.primarySkills}
Secondary Skills: ${formData.secondarySkills || 'Not specified'}
Weekly Commitment: ${formData.weeklyHours || 'Not specified'} hours
Project Owner ID: ${formData.owner_id}

Kindly provide "${formData.employeeName}" access to project "${formData.projectContribution}" for contribution.

Thank you for supporting the InnerSource initiative!

This is an automated message from the InnerSource Project Portal.
© ${new Date().getFullYear()} HCL Software. All rights reserved.
`;
}

/**
 * Sends an email with retry capability
 * @param {Object} transportConfig - Email transport configuration
 * @param {Object} mailOptions - Email options
 * @returns {Promise<boolean>} - Success status
 */
async function sendWithRetries(transportConfig, mailOptions) {
  try {
    for (let attempt = 0; attempt <= EMAIL_SETTINGS.maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          console.log(`🔄 Retry attempt ${attempt} of ${EMAIL_SETTINGS.maxRetries}...`);
          await new Promise(resolve => setTimeout(resolve, EMAIL_SETTINGS.retryDelay));
        }
        
        const transporter = nodemailer.createTransport(transportConfig);
        const info = await transporter.sendMail(mailOptions);
        
        console.log("✅ Email sent successfully:", info.response);
        return true;
      } catch (error) {
        console.error(`❌ Error sending email (attempt ${attempt + 1}/${EMAIL_SETTINGS.maxRetries + 1}):`, error.message);
        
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

/**
 * Logs detailed error information for failed email attempts
 * @param {Error} error - The error object
 */
function logDetailedError(error) {
  if (error.code === 'ECONNRESET') {
    console.log("\n⚠️ NETWORK ISSUE DETECTED: Connection reset");
    console.log("This typically happens when your corporate network is blocking Gmail SMTP access.");
  } else if (error.code === 'EAUTH') {
    console.log("\n⚠️ AUTHENTICATION ERROR: Invalid credentials");
    console.log("Please double-check your email address and app password.");
  }
}

module.exports = sendEmailNotification;
