const fs = require("fs");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} = require("docx");

async function generateDoc() {
  const blue = "1976D2";
  const grey = "666666";
  const black = "000000";
  const white = "FFFFFF";
  const lightGrey = "F5F5F5";

  const cellBorders = {
    top: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
  };

  const headerCellStyle = {
    shading: { fill: blue, type: ShadingType.CLEAR },
    borders: cellBorders,
  };

  function heading(text, level) {
    return new Paragraph({
      children: [
        new TextRun({
          text,
          bold: true,
          size: level === 1 ? 36 : level === 2 ? 28 : 24,
          color: blue,
        }),
      ],
      spacing: { before: level === 1 ? 400 : 300, after: 200 },
    });
  }

  function para(text) {
    return new Paragraph({
      children: [new TextRun({ text, size: 22, color: black })],
      spacing: { after: 150 },
    });
  }

  function bullet(text, bold) {
    const parts = [];
    if (bold) {
      const colonIdx = text.indexOf(":");
      if (colonIdx > -1) {
        parts.push(new TextRun({ text: text.substring(0, colonIdx + 1), bold: true, size: 22 }));
        parts.push(new TextRun({ text: text.substring(colonIdx + 1), size: 22 }));
      } else {
        parts.push(new TextRun({ text, bold: true, size: 22 }));
      }
    } else {
      parts.push(new TextRun({ text, size: 22 }));
    }
    return new Paragraph({
      children: [new TextRun({ text: "• ", size: 22 }), ...parts],
      spacing: { after: 80 },
      indent: { left: 400 },
    });
  }

  function makeTable(headers, rows) {
    const headerRow = new TableRow({
      tableHeader: true,
      children: headers.map(
        (text) =>
          new TableCell({
            ...headerCellStyle,
            children: [
              new Paragraph({
                children: [new TextRun({ text, bold: true, color: white, size: 20 })],
              }),
            ],
          })
      ),
    });

    const dataRows = rows.map(
      (row) =>
        new TableRow({
          children: row.map(
            (cell) =>
              new TableCell({
                borders: cellBorders,
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: cell, size: 20 })],
                  }),
                ],
              })
          ),
        })
    );

    return new Table({
      rows: [headerRow, ...dataRows],
      width: { size: 100, type: WidthType.PERCENTAGE },
    });
  }

  function separator() {
    return new Paragraph({
      children: [new TextRun({ text: "─".repeat(80), color: "CCCCCC", size: 16 })],
      spacing: { before: 200, after: 200 },
    });
  }

  const doc = new Document({
    sections: [
      {
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({ text: "Email Triage Agent", bold: true, size: 48, color: blue }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Project Documentation", size: 28, color: grey }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Prepared by: Aditya Dangi  |  Date: April 2026", size: 20, color: grey }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          separator(),

          // 1. Project Overview
          heading("1. Project Overview", 1),
          para(
            "The Email Triage Agent is an AI-powered application that connects to a user's email account (Gmail/Outlook), fetches emails, and uses a Large Language Model (Google Gemini) to automatically analyze, summarize, and prioritize each email. The results are displayed in a clean dashboard with export options."
          ),
          para(
            "The system is designed to help professionals manage email overload by surfacing the most critical communications first, reducing the time spent manually scanning through inboxes."
          ),

          // 2. Architecture
          heading("2. Architecture & Tech Stack", 1),

          heading("2.1 Backend (Node.js + Express)", 2),
          bullet("Runtime: Node.js 16.x with Express 5.x", true),
          bullet("OAuth 2.0: Google OAuth for authentication (supports Gmail and Outlook)", true),
          bullet("Email API: Gmail API (Google Graph API) for fetching emails", true),
          bullet("LLM: Google Gemini 2.0 Flash for AI-powered email triage", true),
          bullet("Document Generation: docx library for DOCX export", true),
          bullet("Environment Config: dotenv for managing secrets", true),

          heading("2.2 Frontend (Angular 12)", 2),
          bullet("Framework: Angular 12 with TypeScript 4.3", true),
          bullet("HTTP Client: Angular HttpClient for API communication", true),
          bullet("State Management: localStorage for session persistence", true),
          bullet("Styling: Custom CSS with responsive design", true),

          heading("2.3 System Flow", 2),
          para("1. User opens the Angular frontend at http://localhost:4200"),
          para("2. User clicks 'Login with Gmail' → redirected to Google OAuth consent screen"),
          para("3. After authentication, Google redirects back to the server with an authorization code"),
          para("4. Server exchanges the code for an access token and stores it in memory"),
          para("5. Server redirects user back to the Angular app with a login flag"),
          para("6. Angular app calls the /api/process endpoint with optional date filters"),
          para("7. Server fetches emails from Gmail API using the stored access token"),
          para("8. Server sends emails to Gemini LLM in batches of 15 for priority analysis"),
          para("9. Results are returned to the frontend and displayed in a sortable table"),
          para("10. Users can export results as CSV or DOCX files"),

          separator(),

          // 3. Features
          heading("3. Features", 1),
          bullet("OAuth 2.0 Authentication: Secure login via Google (Gmail) with OAuth 2.0 flow", true),
          bullet("AI-Powered Priority Scoring: Emails are analyzed by Gemini LLM and categorized into P1 (Critical), P2 (High), P3 (Medium), P4 (Low)", true),
          bullet("Date Filtering: Filter emails by predefined time ranges — 7 days, 30 days, 3 months, 6 months, 1 year", true),
          bullet("Visual Dashboard: Clean UI with color-coded priority badges and importance progress bars", true),
          bullet("CSV Export: Download triage results as a CSV file for spreadsheet analysis", true),
          bullet("DOCX Export: Download a formatted Word document with styled tables", true),
          bullet("Session Persistence: Login state persists across browser refreshes via localStorage", true),
          bullet("Pagination: Fetches up to 500 emails with Gmail API pagination support", true),
          bullet("Rate Limit Handling: Auto-retry with progressive backoff on Gemini API rate limits", true),
          bullet("Mock Fallback: Gracefully falls back to mock prioritization if LLM is unavailable", true),

          separator(),

          // 4. Advantages
          heading("4. Advantages", 1),
          bullet("Time Saving: Instantly surfaces critical emails — no manual scanning required", true),
          bullet("AI Intelligence: Uses advanced LLM for context-aware prioritization, not just keyword matching", true),
          bullet("Low Cost: Built entirely with free-tier services (Gmail API, Gemini Free)", true),
          bullet("Export Flexibility: Results can be exported as CSV or DOCX for reporting and sharing", true),
          bullet("Simple Architecture: Minimal dependencies, easy to deploy and maintain", true),
          bullet("Privacy-Conscious: Only reads email metadata and previews — not full email bodies", true),
          bullet("Secure Auth: Uses OAuth 2.0 — app never sees the user's password", true),
          bullet("Extensible: Can easily switch between email providers (Gmail ↔ Outlook) or LLM providers (Gemini ↔ Claude ↔ GPT)", true),

          separator(),

          // 5. Disadvantages
          heading("5. Disadvantages & Limitations", 1),

          heading("5.1 Current Limitations (Free Tier)", 2),
          bullet("Gemini Rate Limits: Free tier allows only ~15 requests/minute, causing 429 errors with large email volumes", true),
          bullet("Processing Speed: Large inboxes (200+ emails) take several minutes due to batch delays", true),
          bullet("Token Storage: Access tokens are stored in server memory — lost on server restart, requiring re-login", true),
          bullet("No Token Refresh: OAuth tokens expire after ~1 hour with no automatic refresh logic", true),
          bullet("Single User: Only one user's token is stored at a time — not multi-tenant", true),
          bullet("No Database: No persistent storage — processed results are not cached", true),

          heading("5.2 Technical Limitations", 2),
          bullet("Email Preview Only: Uses bodyPreview/snippet (first ~200 chars) — not the full email body, which limits AI analysis accuracy", true),
          bullet("No Attachment Analysis: Email attachments are not read or analyzed", true),
          bullet("No Thread Context: Each email is analyzed independently — no conversation thread awareness", true),
          bullet("No Learning: The AI doesn't learn from user feedback on priority corrections", true),

          separator(),

          // 6. Paid Version Comparison
          heading("6. Paid Version — Enterprise Upgrade Path", 1),
          para(
            "For company-level deployment (e.g., with Microsoft Outlook / Microsoft 365), the following upgrades would be needed:"
          ),

          heading("6.1 LLM (Gemini / OpenAI / Azure OpenAI)", 2),
          makeTable(
            ["Aspect", "Free Tier (Current)", "Paid Tier"],
            [
              ["Rate Limits", "15 requests/min", "1,000+ requests/min"],
              ["Models", "Gemini 2.0 Flash", "Gemini 1.5 Pro, GPT-4o, Claude Opus"],
              ["Token Limits", "Limited context window", "128K-200K token context"],
              ["Speed", "~3-5 sec per batch", "<1 sec per batch"],
              ["SLA", "None", "99.9% uptime guarantee"],
              ["Data Privacy", "Data may be used for training", "Enterprise: data NOT used for training"],
              ["Cost", "Free", "~$0.01-0.03 per 1K tokens"],
            ]
          ),

          heading("6.2 Email Provider (Microsoft 365 / Google Workspace)", 2),
          makeTable(
            ["Aspect", "Personal Gmail (Current)", "Enterprise (Microsoft 365 / Google Workspace)"],
            [
              ["Auth", "Google OAuth (personal)", "Azure AD / Google Workspace SSO"],
              ["API", "Gmail API", "Microsoft Graph API / Gmail API"],
              ["Rate Limits", "250 quota units/sec", "10,000+ requests/10 min"],
              ["Tenant Support", "Single user", "Multi-tenant, organization-wide"],
              ["Admin Consent", "User-level", "Admin-level consent for org"],
              ["Compliance", "Basic", "SOC 2, HIPAA, GDPR compliant"],
            ]
          ),

          separator(),

          // 7. Data Privacy & Security
          heading("7. Data Privacy & Security Considerations", 1),
          para(
            "When deploying at the company level, especially reading corporate emails, data privacy is critical. The system MUST NOT access or store sensitive personal data such as OTPs, passwords, financial details, or personal messages."
          ),

          heading("7.1 Current Safeguards", 2),
          bullet("OAuth 2.0: App never accesses user credentials (username/password)", true),
          bullet("Read-Only Scope: Uses 'gmail.readonly' — cannot modify, send, or delete emails", true),
          bullet("No Full Body: Only reads subject, sender, date, and preview snippet", true),
          bullet("No Storage: Processed data is not stored in any database", true),
          bullet("Server-Side Processing: Email data stays on the server, not exposed to browser beyond summaries", true),

          heading("7.2 Required Enhancements for Enterprise", 2),
          bullet("Content Filtering: Add server-side regex filters to strip OTPs, passwords, credit card numbers, and PII from email previews BEFORE sending to the LLM", true),
          bullet("Data Masking: Mask sensitive patterns (e.g., '****1234' for card numbers, '***' for OTP codes) in all outputs", true),
          bullet("LLM Data Policy: Use enterprise LLM tier (Azure OpenAI, Gemini Enterprise) where data is NOT used for model training and is processed in compliance with organizational policies", true),
          bullet("Token Encryption: Store OAuth tokens encrypted at rest, not in plain memory", true),
          bullet("HTTPS Only: All communication must use TLS/HTTPS in production", true),
          bullet("Audit Logging: Log who accessed what emails and when, without logging email content", true),
          bullet("Role-Based Access: Only authorized users should be able to access the triage tool", true),
          bullet("Data Residency: Ensure LLM processing happens in the same region as the company's data (e.g., EU data stays in EU)", true),
          bullet("Retention Policy: Processed results should auto-expire and not be retained longer than necessary", true),
          bullet("Admin Consent: For Microsoft 365, an Azure AD admin must grant consent for the app to read emails on behalf of users in the organization", true),

          heading("7.3 Sensitive Data Filtering Example", 2),
          para(
            "Before sending email content to the LLM, the following patterns should be detected and masked:"
          ),
          makeTable(
            ["Data Type", "Pattern Example", "Action"],
            [
              ["OTP Codes", "Your OTP is 482913", "Replace with 'Your OTP is [REDACTED]'"],
              ["Passwords", "Password: MySecret123", "Replace with 'Password: [REDACTED]'"],
              ["Credit Cards", "Card ending 4242 1234 5678 9012", "Replace with 'Card ending [REDACTED]'"],
              ["SSN / Aadhaar", "SSN: 123-45-6789", "Replace with 'SSN: [REDACTED]'"],
              ["API Keys", "sk-ant-api03-...", "Replace with '[API_KEY_REDACTED]'"],
              ["Bank Accounts", "Account: 12345678901234", "Replace with 'Account: [REDACTED]'"],
            ]
          ),

          separator(),

          // 8. Enterprise Architecture Recommendation
          heading("8. Enterprise Architecture Recommendation", 1),
          para("For production/company-level deployment, the recommended architecture would be:"),
          bullet("Frontend: Angular deployed on Azure App Service / Google Cloud Run", true),
          bullet("Backend: Node.js on Azure App Service with managed identity", true),
          bullet("Auth: Azure AD (for Outlook) or Google Workspace SSO", true),
          bullet("LLM: Azure OpenAI Service (GPT-4o) or Gemini Enterprise — with data privacy agreements", true),
          bullet("Database: Azure SQL / Cloud SQL for caching processed results and audit logs", true),
          bullet("Secrets: Azure Key Vault / Google Secret Manager for API keys and tokens", true),
          bullet("Monitoring: Application Insights / Cloud Monitoring for performance and error tracking", true),
          bullet("CI/CD: GitHub Actions or Azure DevOps for automated deployment", true),

          separator(),

          // 9. Cost Estimation
          heading("9. Estimated Monthly Cost (Enterprise)", 1),
          makeTable(
            ["Service", "Estimated Cost/Month"],
            [
              ["Azure OpenAI (GPT-4o) — 100K emails/month", "$50-150"],
              ["Azure App Service (Backend + Frontend)", "$30-60"],
              ["Azure SQL Database", "$15-30"],
              ["Azure Key Vault", "$5"],
              ["Azure AD (included with M365)", "$0"],
              ["Microsoft Graph API (included with M365)", "$0"],
              ["Total", "$100-245/month"],
            ]
          ),

          separator(),

          // 10. Conclusion
          heading("10. Conclusion", 1),
          para(
            "The Email Triage Agent demonstrates a functional AI-powered email prioritization system built with free-tier services. While suitable for personal use and demos, enterprise deployment requires upgrading to paid LLM tiers, implementing robust data privacy measures (PII filtering, encryption, audit logging), and using corporate authentication (Azure AD / Google Workspace SSO)."
          ),
          para(
            "The core architecture is sound and extensible — switching from Gmail to Outlook requires only changing the OAuth provider and email API endpoints. The LLM can be swapped between Gemini, GPT-4, or Claude with minimal code changes. The key investment for enterprise is in security, compliance, and infrastructure — not in rewriting the application logic."
          ),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync("Email_Triage_Agent_Documentation.docx", buffer);
  console.log("Documentation generated: Email_Triage_Agent_Documentation.docx");
}

generateDoc().catch(console.error);
