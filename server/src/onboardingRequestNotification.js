/**
 * Onboarding Request Email Notification
 * Sends email notifications when users submit a request to onboard their project to the InnerSource portal
 */

const nodemailer = require('nodemailer');

// Configuration for email service
const EMAIL_CONFIG = {
  senderEmail: "innersource.portal@hcl-software.com",
  senderPassword: "xktn egbj trbn xhvt", // App password
  recipientEmail: "innersource.portal@hcl-software.com" // InnerSource team email
};

// Email settings with defaults for corporate environments
const EMAIL_SETTINGS = {
  connectionTimeout: 10000,
  socketTimeout: 15000,
  maxRetries: 2,
  retryDelay: 2000
};

/**
 * Create HTML email content for the onboarding request
 * @param {Object} projectData - Project data from the onboarding form
 * @returns {String} - Complete HTML email content
 */
function createRequestEmailContent(projectData) {
  const formattedDate = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Extract tech stack and prepare visualization
  const technologies = projectData.technology ? 
    projectData.technology.split(',').map(t => t.trim()) : 
    ['General'];
  
  // Color palette for tech badges
  const colorPalette = [
    '#03646c', '#15727a', '#1a8a94', '#2c9fa9', '#3db4bf',
    '#6e44a5', '#8349b9', '#9c59da', '#b76cc1', '#d27eb3'
  ];
  
  // Generate tech badges HTML for email
  const techBadgesHTML = technologies.map((tech, index) => {
    const color = colorPalette[index % colorPalette.length];
    return `
      <table cellpadding="0" cellspacing="0" border="0" style="display: inline-table; margin: 5px;">
        <tr>
          <td style="background-color: ${color}; color: white; padding: 8px 14px; border-radius: 50px; font-size: 14px; font-weight: bold; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
            ${tech}
          </td>
        </tr>
      </table>`;
  }).join('');
  
  // Email template
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Project Onboarding Request: ${projectData.title}</title>
</head>
<body style="font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif; margin: 0; padding: 0; background-color: #f5f7fa; color: #333; line-height: 1.6;">
  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt;">
    <tr>
      <td align="center" valign="top" style="padding: 20px 0;">
        <table cellpadding="0" cellspacing="0" border="0" width="600" style="border-collapse: collapse; background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e1e5ea;">
          <!-- Header color strip -->
          <tr>
            <td>
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td width="20%" height="8" style="background-color: #03646c; font-size: 0; line-height: 0;">&nbsp;</td>
                  <td width="20%" height="8" style="background-color: #6e44a5; font-size: 0; line-height: 0;">&nbsp;</td>
                  <td width="20%" height="8" style="background-color: #FFB703; font-size: 0; line-height: 0;">&nbsp;</td>
                  <td width="20%" height="8" style="background-color: #3db4bf; font-size: 0; line-height: 0;">&nbsp;</td>
                  <td width="20%" height="8" style="background-color: #9c59da; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Email header -->
          <tr>
            <td align="center" style="background-color: #0a7c85; color: white; text-align: center; padding: 30px 20px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin-bottom: 5px;">
                <tr>
                  <td align="center" style="font-weight: 600; font-size: 16px; letter-spacing: 1px; text-transform: uppercase;">
                    HCL Software | InnerSource Portal
                  </td>
                </tr>
              </table>
              
              <!-- Email icon -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 20px 0;">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0" border="0" width="80" height="80" style="border-collapse: collapse; background-color: rgba(255, 255, 255, 0.15); border-radius: 50%;">
                      <tr>
                        <td align="center" valign="middle" style="line-height: 0; font-size: 40px; color: white;">
                          ✉️
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Notification title -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td align="center" style="font-size: 28px; font-weight: 700; letter-spacing: 0.5px; padding-bottom: 12px;">
                    New Project Onboarding Request
                  </td>
                </tr>
              </table>
              
              <!-- Subtitle -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td align="center" style="font-size: 16px; letter-spacing: 0.3px; padding-bottom: 20px;">
                    A new project is waiting for your review
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Email content -->
          <tr>
            <td style="padding: 35px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="font-size: 16px; line-height: 1.6; margin-bottom: 30px; color: #444; padding-bottom: 15px; border-bottom: 1px solid #e0e0e0;">
                    Dear InnerSource Team,<br><br>
                    A new project has been submitted for onboarding to the InnerSource Portal on <strong>${formattedDate}</strong>. 
                    The submission details are enclosed below for your review and approval.
                  </td>
                </tr>
              </table>
              
              <!-- Project details section -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; background-color: #f8f9fb; border: 1px solid #e0e0e0; border-radius: 8px; margin-bottom: 30px; margin-top: 20px;">
                <tr>
                  <td style="padding: 25px;">
                    <!-- Project header -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin-bottom: 25px;">
                      <tr>
                        <td align="center">
                          <div style="font-size: 22px; color: #333; font-weight: bold; margin: 0 0 5px 0;">Project Submission Details</div>
                          <div style="font-style: italic; color: #666; font-size: 14px;">Submitted on ${formattedDate}</div>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Project title -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">1</div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Project Title
                              </td>
                            </tr>
                          </table>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff; border-left: 4px solid #0a7c85; border-radius: 6px; margin-left: 15px; box-shadow: 0 1px 5px rgba(0,0,0,0.05);">
                            <tr>
                              <td style="padding: 15px; font-size: 16px; color: #333; line-height: 1.5;">
                                <strong>${projectData.title || 'Not specified'}</strong>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Project description -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">2</div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Description
                              </td>
                            </tr>
                          </table>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff; border-left: 4px solid #0a7c85; border-radius: 6px; margin-left: 15px; box-shadow: 0 1px 5px rgba(0,0,0,0.05);">
                            <tr>
                              <td style="padding: 15px; font-size: 16px; color: #333; line-height: 1.5;">
                                ${projectData.description || 'No description provided'}
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Project owner -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">3</div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Project Owner
                              </td>
                            </tr>
                          </table>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff; border-left: 4px solid #0a7c85; border-radius: 6px; margin-left: 15px; box-shadow: 0 1px 5px rgba(0,0,0,0.05);">
                            <tr>
                              <td style="padding: 15px; font-size: 16px; color: #333; line-height: 1.5;">
                                <table cellpadding="0" cellspacing="0" border="0">
                                  <tr>
                                    <td width="36" height="36" style="border-radius: 50%; background-color: #e3f2fd; color: #1565c0; text-align: center; font-weight: bold; font-size: 16px;">
                                      ${projectData.owner ? projectData.owner.substring(0, 1).toUpperCase() : '?'}
                                    </td>
                                    <td style="padding-left: 10px;">
                                      ${projectData.owner || 'Not specified'}
                                    </td>
                                  </tr>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Product information -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">4</div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Product Information
                              </td>
                            </tr>
                          </table>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff; border-left: 4px solid #0a7c85; border-radius: 6px; margin-left: 15px; box-shadow: 0 1px 5px rgba(0,0,0,0.05);">
                            <tr>
                              <td style="padding: 15px;">
                                <table cellpadding="0" cellspacing="0" border="0" width="100%">
                                  <tr>
                                    <td width="50%" style="padding-right: 8px; vertical-align: top;">
                                      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f0f7fa; padding: 10px; border-radius: 6px;">
                                        <tr>
                                          <td>
                                            <div style="font-size: 12px; text-transform: uppercase; color: #05363b; margin-bottom: 5px;">Product Name</div>
                                            <strong>${projectData.productName || 'Not specified'}</strong>
                                          </td>
                                        </tr>
                                      </table>
                                    </td>
                                    <td width="50%" style="padding-left: 8px; vertical-align: top;">
                                      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #f0f7fa; padding: 10px; border-radius: 6px;">
                                        <tr>
                                          <td>
                                            <div style="font-size: 12px; text-transform: uppercase; color: #05363b; margin-bottom: 5px;">Product Team</div>
                                            <strong>${projectData.productTeam || 'Not specified'}</strong>
                                          </td>
                                        </tr>
                                      </table>
                                    </td>
                                  </tr>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Repository URL -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">5</div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Repository URL
                              </td>
                            </tr>
                          </table>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff; border-left: 4px solid #0a7c85; border-radius: 6px; margin-left: 15px; box-shadow: 0 1px 5px rgba(0,0,0,0.05);">
                            <tr>
                              <td style="padding: 15px; font-size: 16px; color: #333; line-height: 1.5; word-break: break-all;">
                                <a href="${projectData.repoUrl}" style="color: #0a7c85;">${projectData.repoUrl || 'Not provided'}</a>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Required skills -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">6</div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Required Skills
                              </td>
                            </tr>
                          </table>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff; border-left: 4px solid #0a7c85; border-radius: 6px; margin-left: 15px; box-shadow: 0 1px 5px rgba(0,0,0,0.05);">
                            <tr>
                              <td style="padding: 15px; font-size: 16px; color: #333; line-height: 1.5;">
                                ${projectData.skills ? 
                                  projectData.skills.split(',').map(skill => 
                                    `<span style="display: inline-block; background-color: #e3f2fd; color: #1565c0; padding: 5px 12px; border-radius: 50px; font-size: 14px; margin: 2px;">${skill.trim()}</span>`
                                  ).join(' ') : 
                                  'Not specified'
                                }
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Tech stack section -->
                    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 20px; padding-top: 10px; border-top: 1px dashed #e0e0e0;">
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 8px;">
                            <tr>
                              <td style="width: 24px; padding: 0;" align="center" valign="middle">
                                <div style="background-color: #0a7c85; width: 24px; height: 24px; border-radius: 50%; color: white; text-align: center; font-size: 12px; line-height: 24px; font-weight: bold; display: inline-block;">
                                  <span style="color: white; font-size: 12px;">≡</span>
                                </div>
                              </td>
                              <td style="padding-left: 8px; font-weight: 700; font-size: 16px; color: #05363b; border-bottom: 2px dotted #c1e1e3; padding-bottom: 5px;">
                                Technology Stack
                              </td>
                            </tr>
                          </table>
                          <div style="text-align: center; margin-top: 15px;">
                            ${techBadgesHTML}
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Review button -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" bgcolor="#0a7c85" style="border-radius: 8px;">
                          <a href="${projectData.repoUrl}" target="_blank" style="color:#ffffff;display:inline-block;font-family:Helvetica, Arial, sans-serif;font-size:16px;font-weight:bold;line-height:50px;text-align:center;text-decoration:none;width:200px;-webkit-text-size-adjust:none;">Review Project</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Email footer -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
                <tr>
                  <td align="center" style="font-size: 14px; color: #777; line-height: 1.5;">
                    <p>This is an automated message from the HCLSoftware InnerSource Portal. <br>Please do not reply directly to this email.</p>
                    <p style="margin: 0;">© ${new Date().getFullYear()} HCLSoftware | InnerSource Portal</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Send email notification for onboarding request
 * @param {Object} projectData - Project data from the form submission
 * @returns {Promise<Boolean>} - Whether the email was sent successfully
 */
async function sendOnboardingRequestEmail(projectData) {
  try {
    console.log("Sending onboarding request email for project:", projectData.title);
    
    // Create email content
    const htmlContent = createRequestEmailContent(projectData);
    const subject = `New InnerSource Project Onboarding Request: ${projectData.title}`;
    
    // Configure email transport
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: EMAIL_CONFIG.senderEmail,
        pass: EMAIL_CONFIG.senderPassword,
      },
      connectionTimeout: EMAIL_SETTINGS.connectionTimeout,
      socketTimeout: EMAIL_SETTINGS.socketTimeout
    });
    
    // Email options
    const mailOptions = {
      from: EMAIL_CONFIG.senderEmail,
      to: EMAIL_CONFIG.recipientEmail,
      cc: 'innersource-portal@hcl-software.com',
      subject: subject,
      html: htmlContent
    };
    
    // Send email with retry logic
    let retryCount = 0;
    
    async function attemptSend() {
      try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        return true;
      } catch (error) {
        console.error(`Email sending failed (attempt ${retryCount + 1}):`, error.message);
        
        if (retryCount < EMAIL_SETTINGS.maxRetries) {
          retryCount++;
          console.log(`Retrying in ${EMAIL_SETTINGS.retryDelay / 1000} seconds...`);
          await new Promise(resolve => setTimeout(resolve, EMAIL_SETTINGS.retryDelay));
          return attemptSend();
        } else {
          console.error('Maximum retry attempts reached. Email could not be sent.');
          return false;
        }
      }
    }
    
    return await attemptSend();
  } catch (error) {
    console.error('Error in sending notification email:', error);
    return false;
  }
}

module.exports = sendOnboardingRequestEmail;