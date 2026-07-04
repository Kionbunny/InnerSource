/**
 * Boarding Pass Email Template Module
 * Provides templates and helper functions for InnerSource project boarding pass emails
 */

/**
 * Creates HTML email content for the onboarding boarding pass
 * @param {Object} projectData - Project data for the boarding pass
 * @returns {String} - Complete HTML email content
 */
function createBoardingPassHTML(projectData) {
  // Format current date for approval date display
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric'
  });
  
  // Format project data with defaults for any missing fields
  const formattedProject = {
    title: projectData.title || 'Untitled Project',
    description: projectData.description || 'No description provided',
    skills: projectData.skills || 'N/A',
    features: projectData.features || 'N/A',
    owner: projectData.owner || 'No owner specified',
    repoUrl: projectData.repoUrl || '#',
    approvalDate: formattedDate,
    zone: projectData.technology || 'N/A'
  };
  
  // Create HTML email content using boarding pass template
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Project Successfully Onboarded: ${formattedProject.title}</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; color: #333; line-height: 1.6;">
  <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; border: 1px solid #ddd; border-radius: 4px; overflow: hidden;">
    <div style="padding: 20px; background-color: #03646c; text-align: center;">
      <div style="color: #ffffff; font-size: 16px; font-weight: 600; margin-bottom: 5px;">HCLSoftware</div>
      <h2 style="color: #ffffff; margin: 0; font-size: 24px;">InnerSource Project Portal</h2>
    </div>
    
    <div style="padding: 25px; color: #444;">
      <div style="font-size: 18px; margin-bottom: 20px;">Dear ${formattedProject.owner.split('@')[0]},</div>
      
      <div style="font-weight: 600; color: #03646c; font-size: 20px; margin-bottom: 10px;">
        Congratulations! 🎉 Your project "${formattedProject.title}" has been successfully onboarded to the HCL InnerSource Portal on ${formattedDate}.
      </div>
      
      <p>
        Your project is now visible on the InnerSource portal and available for collaboration across the organization. 
        This is a significant step toward fostering innovation and collaboration within HCL Software.
      </p>
      
      <p>
        We've created a special boarding pass for your project below:
      </p>
      
      <!-- Boarding Pass -->
      <div style="margin: 30px 0; border: 2px solid #03646c; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #03646c; color: white; padding: 12px; text-align: center;">
          <div style="color: #ffffff; font-size: 16px; font-weight: 600; margin-bottom: 5px;">HCLSoftware</div>
          <div style="font-size: 14px; margin-top: 5px;">| InnerSource Project Portal</div>
          <h3 style="font-size: 20px; font-weight: 600; margin: 0;">✈ InnerSource Onboarding</h3>
        </div>
        
        <div style="display: flex; justify-content: space-between; padding: 15px; background-color: #f9f9f9; border-bottom: 1px solid #eee;">
          <div style="font-weight: 600; font-size: 18px;">${formattedProject.title}</div>
          <div style="text-align: right;">✈️ InnerSource Portal</div>
        </div>
        
        <div style="padding: 15px;">
          <div style="display: flex; margin-bottom: 12px;">
            <div style="font-weight: 600; width: 130px; color: #555;">Date</div>
            <div style="flex: 1;">${formattedProject.approvalDate}</div>
          </div>
          
          <div style="display: flex; margin-bottom: 12px;">
            <div style="font-weight: 600; width: 130px; color: #555;">Owner</div>
            <div style="flex: 1;">${formattedProject.owner}</div>
          </div>
          
          <div style="display: flex; margin-bottom: 12px;">
            <div style="font-weight: 600; width: 130px; color: #555;">Zone</div>
            <div style="flex: 1;">${formattedProject.zone}</div>
          </div>
          
          <div style="display: flex; margin-bottom: 12px;">
            <div style="font-weight: 600; width: 130px; color: #555;">Other Skills</div>
            <div style="flex: 1;">${formattedProject.skills}</div>
          </div>
        </div>
        
        <div style="background-color: #03646c; color: white; text-align: center; padding: 15px; font-size: 18px; font-weight: 600;">
          Welcome aboard!
        </div>
        
        <div style="padding: 15px;">
          <div>Welcome to InnerSource!</div>
          
          <div style="background-color: #f5f0fa; border-left: 4px solid #7b3daf; padding: 12px; margin: 15px 0; font-style: italic;">
            ✨ InnerSource Tip: Collaboration is our in-flight entertainment. No need to switch to airplane mode!
          </div>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-top: 1px solid #eee;">
          <div style="display: flex; margin-bottom: 12px;">
            <div style="font-weight: 600; width: 130px; color: #555;">Repository URL</div>
            <div style="flex: 1;">${formattedProject.repoUrl}</div>
          </div>
          
          <div style="display: flex; margin-bottom: 12px;">
            <div style="font-weight: 600; width: 130px; color: #555;">Approved</div>
            <div style="flex: 1;">${formattedProject.approvalDate}</div>
          </div>
          
          <a href="${formattedProject.repoUrl}" style="display: inline-block; background-color: #03646c; color: white; text-decoration: none; padding: 8px 15px; border-radius: 4px; margin-top: 8px;">View Repository</a>
        </div>
        
        <div style="background-color: #f2f2f2; padding: 10px 15px; text-align: center; font-size: 12px; color: #666;">
          This is an automated message from the HCL InnerSource Project Portal.<br>
          © ${new Date().getFullYear()} HCL Software. All rights reserved.
        </div>
      </div>
      
      <div style="margin-top: 30px;">
        <h3 style="color: #03646c; margin-bottom: 12px;">Next Steps for Your InnerSource Journey:</h3>
        <ul style="padding-left: 20px;">
          <li style="margin-bottom: 8px;">Review your project's visibility and settings in the portal</li>
          <li style="margin-bottom: 8px;">Consider creating a comprehensive README.md with setup instructions</li>
          <li style="margin-bottom: 8px;">Define good "first issues" for new contributors</li>
          <li style="margin-bottom: 8px;">Share your project with potential collaborators</li>
        </ul>
        
        <p>
          If you need any assistance with your InnerSource project, have questions, or would like to provide feedback, 
          please don't hesitate to reach out to the InnerSource team.
        </p>
      </div>
      
      <div style="margin-top: 30px;">
        <p>Best regards,</p>
        <p style="font-weight: 600; color: #03646c;">The HCLSW InnerSource Team</p>
        <p>
          <a href="mailto:innersource.portal@hcl-software.com" style="color: #03646c;">innersource.portal@hcl-software.com</a>
        </p>
      </div>
    </div>
    
    <div style="padding: 15px; text-align: center; background-color: #f2f2f2; font-size: 12px; color: #666; border-top: 1px solid #ddd;">
      This is an automated message from the HCL InnerSource Project Portal.<br>
      © ${new Date().getFullYear()} HCL Software. All rights reserved.
    </div>
  </div>
</body>
</html>`;
}

/**
 * Creates a plain text version of the email
 * @param {Object} projectData - Project data for the email
 * @returns {String} - Plain text email content
 */
function createPlainTextEmail(projectData) {
  // Format current date for approval date display
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric'
  });
  
  // Format project data with defaults for any missing fields
  const formattedProject = {
    title: projectData.title || 'Untitled Project',
    description: projectData.description || 'No description provided',
    skills: projectData.skills || 'N/A',
    features: projectData.features || 'N/A',
    owner: projectData.owner || 'No owner specified',
    repoUrl: projectData.repoUrl || '#',
    approvalDate: formattedDate,
    zone: projectData.technology || 'N/A'
  };
  
  return `Dear ${formattedProject.owner.split('@')[0]},

Congratulations! 🎉 Your project "${formattedProject.title}" has been successfully onboarded to the HCL InnerSource Portal on ${formattedDate}.

Your project is now visible on the InnerSource portal and available for collaboration across the organization. This is a significant step toward fostering innovation and collaboration within HCL Software.

We've created a special boarding pass for your project below:

HCLSoftware
| InnerSource Project Portal
✈ InnerSource Onboarding

${formattedProject.title} ✈️ InnerSource Portal

Date: ${formattedProject.approvalDate}
Owner: ${formattedProject.owner}
Zone: ${formattedProject.zone}
Other Skills: ${formattedProject.skills}

Welcome aboard!
Welcome to InnerSource!

✨ InnerSource Tip: Collaboration is our in-flight entertainment. No need to switch to airplane mode!

Repository URL: ${formattedProject.repoUrl}
Approved: ${formattedProject.approvalDate}

Next Steps for Your InnerSource Journey:
- Review your project's visibility and settings in the portal
- Consider creating a comprehensive README.md with setup instructions
- Define good "first issues" for new contributors
- Share your project with potential collaborators

If you need any assistance with your InnerSource project, have questions, or would like to provide feedback, please don't hesitate to reach out to the InnerSource team.

Best regards,

The HCL InnerSource Team
innersource.portal@hcl-software.com

This is an automated message from the HCL InnerSource Project Portal.
© ${new Date().getFullYear()} HCL Software. All rights reserved.`;
}

/**
 * Formats project data with defaults for any missing fields
 * @param {Object} projectData - Raw project data
 * @returns {Object} - Formatted project data with defaults
 */
function formatProjectData(projectData) {
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric'
  });
  
  return {
    title: projectData.title || 'Untitled Project',
    description: projectData.description || 'No description provided',
    skills: projectData.skills || 'N/A',
    features: projectData.features || 'N/A',
    owner: projectData.owner || 'No owner specified',
    repoUrl: projectData.repoUrl || '#',
    approvalDate: formattedDate,
    zone: projectData.technology || 'N/A'
  };
}

// Export the template module
module.exports = {
  createBoardingPassHTML,
  createPlainTextEmail,
  formatProjectData
};