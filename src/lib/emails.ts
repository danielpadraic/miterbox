export type InquiryEmailData = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  message: string;
};

const IVORY = "#F9F7F4";
const IVORY_DEEP = "#F3EFE9";
const CHARCOAL = "#1C1C1A";
const WALNUT = "#8B7355";
const MUTED = "#6B675F";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function display(value: string, fallback = "—") {
  const trimmed = value.trim();
  return trimmed ? escapeHtml(trimmed) : fallback;
}

function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://www.miterboxidaho.com"
  );
}

function emailShell({
  preheader,
  eyebrow,
  title,
  body,
}: {
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
}) {
  const url = siteUrl();
  const logo = `${url}/images/menu-logo.png`;

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:${IVORY_DEEP};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      ${escapeHtml(preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${IVORY_DEEP};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${IVORY};border:1px solid rgba(28,28,26,0.08);">
            <tr>
              <td style="padding:36px 36px 20px;text-align:center;border-bottom:1px solid rgba(28,28,26,0.08);">
                <img src="${logo}" alt="MITERBOX" width="168" style="display:inline-block;width:168px;height:auto;border:0;" />
                <p style="margin:16px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:${WALNUT};">
                  ${escapeHtml(eyebrow)}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 36px 12px;">
                <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;font-weight:500;color:${CHARCOAL};">
                  ${escapeHtml(title)}
                </h1>
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:8px 36px 32px;">
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:0.08em;color:${WALNUT};">
                  MITERBOX
                </p>
                <p style="margin:6px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;line-height:1.6;color:${MUTED};">
                  Cabinetry &amp; artisan carpentry · Nampa, Idaho · Since 1994
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function detailRow(label: string, value: string) {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid rgba(28,28,26,0.08);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${WALNUT};width:34%;vertical-align:top;">
      ${escapeHtml(label)}
    </td>
    <td style="padding:10px 0;border-bottom:1px solid rgba(28,28,26,0.08);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.5;color:${CHARCOAL};vertical-align:top;">
      ${display(value)}
    </td>
  </tr>`;
}

export function inquiryNotificationEmail(data: InquiryEmailData) {
  const subject = `New inquiry from ${data.name}`;
  const html = emailShell({
    preheader: `${data.name} sent a project inquiry through the MITERBOX website.`,
    eyebrow: "New inquiry",
    title: "A new conversation has arrived.",
    body: `
      <p style="margin:0 0 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.7;color:${MUTED};">
        Someone reached out through the website. Reply directly to this email to write them back.
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${detailRow("Name", data.name)}
        ${detailRow("Email", data.email)}
        ${detailRow("Phone", data.phone)}
        ${detailRow("Project", data.projectType)}
        ${detailRow("Location", data.location)}
      </table>
      <p style="margin:24px 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${WALNUT};">
        Message
      </p>
      <p style="margin:0;padding:16px 18px;background:${IVORY_DEEP};font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.7;color:${CHARCOAL};white-space:pre-wrap;">
        ${escapeHtml(data.message)}
      </p>
    `,
  });

  const text = [
    "New MITERBOX inquiry",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "—"}`,
    `Project: ${data.projectType || "—"}`,
    `Location: ${data.location || "—"}`,
    "",
    data.message,
  ].join("\n");

  return { subject, html, text };
}

export function inquiryConfirmationEmail(data: InquiryEmailData) {
  const firstName = data.name.trim().split(/\s+/)[0] || data.name;
  const subject = "Thank you for writing to MITERBOX";
  const html = emailShell({
    preheader:
      "Your note reached the workshop. I will read it carefully and follow up if the project is a good fit.",
    eyebrow: "Inquiry received",
    title: `Thank you, ${firstName}.`,
    body: `
      <p style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:16px;line-height:1.75;color:${CHARCOAL};">
        Your note arrived at the workshop. I only take on a few projects each year, so I read every inquiry carefully.
      </p>
      <p style="margin:0 0 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:16px;line-height:1.75;color:${MUTED};">
        If the work looks like a good fit, I will follow up personally. Until then, here is a copy of what you sent.
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${detailRow("Project", data.projectType)}
        ${detailRow("Location", data.location)}
        ${detailRow("Phone", data.phone)}
      </table>
      <p style="margin:24px 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${WALNUT};">
        Your message
      </p>
      <p style="margin:0 0 24px;padding:16px 18px;background:${IVORY_DEEP};font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.7;color:${CHARCOAL};white-space:pre-wrap;">
        ${escapeHtml(data.message)}
      </p>
      <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.7;color:${MUTED};">
        With appreciation,<br />
        Phil · MITERBOX
      </p>
    `,
  });

  const text = [
    `Thank you, ${firstName}.`,
    "",
    "Your note arrived at the workshop. I only take on a few projects each year, so I read every inquiry carefully.",
    "If the work looks like a good fit, I will follow up personally.",
    "",
    `Project: ${data.projectType || "—"}`,
    `Location: ${data.location || "—"}`,
    `Phone: ${data.phone || "—"}`,
    "",
    data.message,
    "",
    "With appreciation,",
    "Phil · MITERBOX",
  ].join("\n");

  return { subject, html, text };
}
