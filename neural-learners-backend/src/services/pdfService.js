import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../../uploads/resumes");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Generate HTML for resume
function generateResumeHTML(resume) {
  const {
    personalInfo,
    experience,
    education,
    skills,
    projects,
    certifications,
  } = resume;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${resume.name}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Arial', sans-serif;
      line-height: 1.6;
      color: #333;
      background: white;
      padding: 40px;
      font-size: 11pt;
    }

    .header {
      text-align: center;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 15px;
      margin-bottom: 25px;
    }

    .header h1 {
      font-size: 28pt;
      font-weight: bold;
      color: #1f2937;
      margin-bottom: 8px;
    }

    .contact-info {
      display: flex;
      justify-content: center;
      gap: 15px;
      flex-wrap: wrap;
      font-size: 10pt;
      color: #4b5563;
      margin-top: 8px;
    }

    .contact-info span {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .links {
      display: flex;
      justify-content: center;
      gap: 15px;
      margin-top: 8px;
      font-size: 10pt;
    }

    .links a {
      color: #2563eb;
      text-decoration: none;
    }

    .section {
      margin-bottom: 20px;
    }

    .section-title {
      font-size: 14pt;
      font-weight: bold;
      color: #1f2937;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 5px;
      margin-bottom: 12px;
    }

    .summary {
      font-size: 10.5pt;
      line-height: 1.5;
      color: #4b5563;
      text-align: justify;
    }

    .experience-item,
    .education-item,
    .project-item,
    .certification-item {
      margin-bottom: 15px;
    }

    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 5px;
    }

    .item-title {
      font-weight: bold;
      font-size: 11pt;
      color: #1f2937;
    }

    .item-subtitle {
      font-size: 10pt;
      color: #6b7280;
      margin-top: 2px;
    }

    .item-date {
      font-size: 10pt;
      color: #6b7280;
      white-space: nowrap;
    }

    .description {
      font-size: 10pt;
      color: #4b5563;
      margin-top: 6px;
      white-space: pre-line;
      line-height: 1.5;
    }

    .skills-container {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .skill-tag {
      background: #f3f4f6;
      color: #374151;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 10pt;
      border: 1px solid #e5e7eb;
    }

    .technologies {
      font-size: 10pt;
      color: #6b7280;
      margin-top: 4px;
    }

    .project-link {
      color: #2563eb;
      text-decoration: none;
      font-size: 10pt;
      margin-left: 8px;
    }

    @media print {
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <!-- Header -->
  <div class="header">
    <h1>${personalInfo?.fullName || "Your Name"}</h1>
    <div class="contact-info">
      ${personalInfo?.email ? `<span>📧 ${personalInfo.email}</span>` : ""}
      ${personalInfo?.phone ? `<span>📞 ${personalInfo.phone}</span>` : ""}
      ${personalInfo?.location ? `<span>📍 ${personalInfo.location}</span>` : ""}
    </div>
    ${
      personalInfo?.linkedin || personalInfo?.github || personalInfo?.portfolio
        ? `
    <div class="links">
      ${personalInfo?.linkedin ? `<a href="https://${personalInfo.linkedin}">LinkedIn</a>` : ""}
      ${personalInfo?.github ? `<a href="https://${personalInfo.github}">GitHub</a>` : ""}
      ${personalInfo?.portfolio ? `<a href="https://${personalInfo.portfolio}">Portfolio</a>` : ""}
    </div>
    `
        : ""
    }
  </div>

  <!-- Professional Summary -->
  ${
    personalInfo?.summary
      ? `
  <div class="section">
    <div class="section-title">Professional Summary</div>
    <div class="summary">${personalInfo.summary}</div>
  </div>
  `
      : ""
  }

  <!-- Experience -->
  ${
    experience && experience.length > 0
      ? `
  <div class="section">
    <div class="section-title">Experience</div>
    ${experience
      .map(
        (exp) => `
      <div class="experience-item">
        <div class="item-header">
          <div>
            <div class="item-title">${exp.position || "Position"}</div>
            <div class="item-subtitle">
              ${exp.company || "Company"}${exp.location ? ` • ${exp.location}` : ""}
            </div>
          </div>
          <div class="item-date">
            ${exp.startDate || "Start"} - ${exp.endDate || "Present"}
          </div>
        </div>
        ${exp.description ? `<div class="description">${exp.description}</div>` : ""}
      </div>
    `,
      )
      .join("")}
  </div>
  `
      : ""
  }

  <!-- Education -->
  ${
    education && education.length > 0
      ? `
  <div class="section">
    <div class="section-title">Education</div>
    ${education
      .map(
        (edu) => `
      <div class="education-item">
        <div class="item-header">
          <div>
            <div class="item-title">${edu.degree || "Degree"}</div>
            <div class="item-subtitle">${edu.institution || "Institution"}</div>
          </div>
          <div>
            ${edu.graduationDate ? `<div class="item-date">${edu.graduationDate}</div>` : ""}
            ${edu.gpa ? `<div class="item-date">GPA: ${edu.gpa}</div>` : ""}
          </div>
        </div>
      </div>
    `,
      )
      .join("")}
  </div>
  `
      : ""
  }

  <!-- Skills -->
  ${
    skills && skills.length > 0
      ? `
  <div class="section">
    <div class="section-title">Skills</div>
    <div class="skills-container">
      ${skills.map((skill) => `<span class="skill-tag">${skill.name}</span>`).join("")}
    </div>
  </div>
  `
      : ""
  }

  <!-- Projects -->
  ${
    projects && projects.length > 0
      ? `
  <div class="section">
    <div class="section-title">Projects</div>
    ${projects
      .map(
        (project) => `
      <div class="project-item">
        <div class="item-title">
          ${project.name || "Project Name"}
          ${project.link ? `<a href="https://${project.link}" class="project-link">Link</a>` : ""}
        </div>
        ${project.description ? `<div class="description">${project.description}</div>` : ""}
        ${
          project.technologies && project.technologies.length > 0
            ? `<div class="technologies"><strong>Technologies:</strong> ${project.technologies.join(", ")}</div>`
            : ""
        }
      </div>
    `,
      )
      .join("")}
  </div>
  `
      : ""
  }

  <!-- Certifications -->
  ${
    certifications && certifications.length > 0
      ? `
  <div class="section">
    <div class="section-title">Certifications</div>
    ${certifications
      .map(
        (cert) => `
      <div class="certification-item">
        <div class="item-title">${cert.name || "Certification"}</div>
        <div class="item-subtitle">
          ${cert.issuer || "Issuer"}${cert.date ? ` • ${cert.date}` : ""}
        </div>
        ${cert.credentialId ? `<div class="item-subtitle">Credential ID: ${cert.credentialId}</div>` : ""}
      </div>
    `,
      )
      .join("")}
  </div>
  `
      : ""
  }
</body>
</html>
  `;
}

// Generate PDF from resume
export async function generateResumePDF(resume) {
  console.log(`📄 Generating PDF for resume: ${resume.name}`);

  let browser;
  try {
    // Generate HTML
    const html = generateResumeHTML(resume);

    // Launch browser
    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    // Set content
    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    // Generate PDF
    const filename = `resume_${resume._id}_${Date.now()}.pdf`;
    const filepath = path.join(uploadsDir, filename);

    await page.pdf({
      path: filepath,
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        right: "15mm",
        bottom: "20mm",
        left: "15mm",
      },
    });

    await browser.close();

    console.log(`✅ PDF generated: ${filename}`);

    return {
      filename,
      filepath,
      url: `/uploads/resumes/${filename}`,
    };
  } catch (error) {
    if (browser) {
      await browser.close();
    }
    console.error("❌ PDF generation error:", error);
    throw error;
  }
}

export default { generateResumePDF };
