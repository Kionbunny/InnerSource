/**
 * Project Onboarding Email Notification
 * Sends boarding pass email notifications when admins approve project onboarding
 */

const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const boardingPassTemplate = require('./boardingPassTemplate');

// Email configuration
const EMAIL_CONFIG = {
  senderEmail: "innersource.portal@hcl-software.com",
  senderPassword: "xktn egbj trbn xhvt", // App password
  recipientEmail: "innersource.portal@hcl-software.com" // Default recipient (only used as fallback or CC)
};

// Corporate environment email settings
const EMAIL_SETTINGS = {
  connectionTimeout: 10000,  // 10 seconds
  socketTimeout: 15000,      // 15 seconds
  maxRetries: 2,             // Number of retry attempts
  retryDelay: 2000,          // Delay between retries in milliseconds
  alwaysSaveToFile: true,    // Always save email to file regardless of send success
  bypassEmailSendingInDev: process.env.NODE_ENV === 'development' && process.env.SEND_REAL_EMAILS !== 'true'
};

/**
 * Send boarding pass email notification for a successfully onboarded project
 * @param {Object} projectData - Project data for the email
 * @param {boolean} sendRealEmail - Whether to attempt sending a real email (default: true)
 * @returns {Promise<object>} - Result object with success status and file paths
 */
async function sendProjectOnboardingEmail(projectData, sendRealEmail = true) {
  console.log("Project onboarding data received for email notification:", JSON.stringify(projectData, null, 2));
  
  // Generate email content using template functions
  const htmlContent = boardingPassTemplate.createBoardingPassHTML(projectData);
  const plainTextContent = boardingPassTemplate.createPlainTextEmail(projectData);
  
  // Create timestamp for filename
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const testOutputDir = path.join(__dirname, 'test-output');
  
  try {
    // Create test-output directory if it doesn't exist
    if (!fs.existsSync(testOutputDir)) {
      fs.mkdirSync(testOutputDir, { recursive: true });
    }
    
    // Determine the recipient email - prioritize project owner over default
    const recipientEmail = projectData.owner || EMAIL_CONFIG.recipientEmail;
    
    // Always save the HTML template and metadata to file for reference
    const htmlFilePath = path.join(testOutputDir, `boarding-pass-${timestamp}.html`);
    const metadataFilePath = path.join(testOutputDir, `boarding-pass-${timestamp}.json`);
    
    fs.writeFileSync(htmlFilePath, htmlContent);
    fs.writeFileSync(metadataFilePath, JSON.stringify({
      timestamp: new Date().toISOString(),
      type: "boarding_pass",
      recipientEmail: recipientEmail,
      subject: `Project Successfully Onboarded: ${projectData.title}`,
      projectData: projectData,
      htmlPreviewPath: htmlFilePath
    }, null, 2));
    
    console.log("Boarding pass email saved to files:");
    console.log(`- HTML preview: ${htmlFilePath}`);
    console.log(`- Email metadata: ${metadataFilePath}`);
    
    // Create a response object with file paths that will be returned regardless of email sending success
    const responseObject = {
      success: true,
      message: "Email content saved to file successfully",
      files: {
        htmlPath: htmlFilePath.replace(/\\/g, '/'),
        metadataPath: metadataFilePath.replace(/\\/g, '/'),
      }
    };
    
    // Check if we should bypass email sending in development
    if (EMAIL_SETTINGS.bypassEmailSendingInDev) {
      console.log("\n⚠️ Email sending bypassed in development mode");
      console.log("To enable real email sending in development, set SEND_REAL_EMAILS=true");
      responseObject.message = "Email saved to files only (development mode)";
      return responseObject;
    }
    
    // Send email if requested
    if (sendRealEmail) {
      console.log(`\n📧 Attempting to send boarding pass email to project owner: ${recipientEmail}`);
      
      // Create email transport configuration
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
      
      // Create email message
      const mailOptions = {
        from: `"HCLSW InnerSource Team" <${EMAIL_CONFIG.senderEmail}>`,
        to: recipientEmail, // Send directly to project owner
        cc: `${EMAIL_CONFIG.recipientEmail}, innersource-portal@hcl-software.com`, // CC the InnerSource team and the portal
        subject: `Project Successfully Onboarded: ${projectData.title}`,
        html: htmlContent,
        text: plainTextContent
      };
      
      // Attempt to send with retries
      for (let attempt = 0; attempt <= EMAIL_SETTINGS.maxRetries; attempt++) {
        try {
          if (attempt > 0) {
            console.log(`\n🔄 Retry attempt ${attempt} of ${EMAIL_SETTINGS.maxRetries}...`);
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, EMAIL_SETTINGS.retryDelay));
          }
          
          // Create a fresh transporter for each attempt to avoid connection issues
          const transporter = nodemailer.createTransport(transportConfig);
          
          const info = await transporter.sendMail(mailOptions);
          console.log(`✅ Boarding pass email sent successfully to: ${recipientEmail}`);
          console.log("Email response:", info.response);
          
          responseObject.emailSent = true;
          responseObject.message = `Email sent successfully to ${recipientEmail}`;
          return responseObject;
        } catch (error) {
          console.error(`❌ Error sending boarding pass email (attempt ${attempt + 1}/${EMAIL_SETTINGS.maxRetries + 1}):`, error.message);
          
          // If it's the last attempt, show more details but still return the file paths
          if (attempt === EMAIL_SETTINGS.maxRetries) {
            console.log("\n⚠️ Email sending failed, but boarding pass was saved to file: " + htmlFilePath);
            console.log("You can manually forward the email or retry the operation.");
            
            responseObject.emailSent = false;
            responseObject.error = error.message;
            responseObject.message = "Email sending failed but content was saved to file";
            return responseObject;
          }
        }
      }
    }
    
    // If email sending wasn't requested, still return success with file paths
    return responseObject;
  } catch (err) {
    console.error("Error in boarding pass email process:", err);
    return {
      success: false,
      message: "Error processing boarding pass email",
      error: err.message
    };
  }
}

module.exports = sendProjectOnboardingEmail;