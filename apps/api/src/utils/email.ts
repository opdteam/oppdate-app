const RESEND_API_URL = "https://api.resend.com/emails";

interface EmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.EMAIL_FROM || "OppDate <noreply@oppdate.com>";

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const WEB_URL = process.env.WEB_URL || "https://oppdate.com";
const LOGO_URL = `${WEB_URL}/assets/logo-vars/monogram-transparent.png`;
const WORDMARK_URL = `${WEB_URL}/assets/logo-vars/wordmark-only.png`;
const HEADER_BG_URL = `${WEB_URL}/assets/email-header-bg.jpg`;

// HTML/CSS icon builders -- no images, renders in every email client
function iconCircle(char: string, bg: string, fg: string, size = 48): string {
  return `<td style="width:${size}px;height:${size}px;vertical-align:middle;padding-right:16px;">
    <div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};text-align:center;line-height:${size}px;font-size:${Math.round(size * 0.46)}px;color:${fg};font-family:Arial,sans-serif;">
      ${char}
    </div>
  </td>`;
}


function layout(preheader: string, bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="X-UA-Compatible" content="IE=edge" />
<title>OppDate</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<![endif]-->
</head>
<body style="margin:0;padding:0;background:#f0ebe5;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">

<!-- preheader -->
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheader}&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;</div>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0ebe5;">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);">

        <!-- Header with aurora background image -->
        <tr>
          <td style="background:#1a1107;background-image:url('${HEADER_BG_URL}');background-size:cover;background-position:center;">
            <!--[if gte mso 9]>
            <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:600px;height:80px;">
            <v:fill type="frame" src="${HEADER_BG_URL}" color="#1a1107"/>
            <v:textbox inset="0,0,0,0">
            <![endif]-->
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding:28px 40px 24px;">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="vertical-align:middle;padding-right:16px;">
                        <img src="${LOGO_URL}" alt="OppDate" width="44" height="44" style="display:block;border:0;" />
                      </td>
                      <td style="vertical-align:middle;border-left:2px solid rgba(196,136,28,0.4);padding-left:16px;">
                        <img src="${WORDMARK_URL}" alt="OppDate" height="28" style="display:block;border:0;height:28px;width:auto;" />
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
            <!--[if gte mso 9]>
            </v:textbox>
            </v:rect>
            <![endif]-->
          </td>
        </tr>

        <!-- Amber gradient bar -->
        <tr>
          <td style="height:3px;background:linear-gradient(90deg,#c4881c,#d4973a,#e4b86a,#d4973a,#c4881c);font-size:0;line-height:0;">&nbsp;</td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:0;">
            ${bodyContent}
          </td>
        </tr>

        <!-- Sign-off -->
        <tr>
          <td align="center" style="padding:8px 36px 20px;">
            <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#c4881c;font-style:italic;letter-spacing:0.3px;font-weight:700;">Stay OppDated.</p>
            <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#a09070;">Thank you for being part of the OppDate community.</p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#1a1107;padding:24px 36px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="vertical-align:middle;">
                  <p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#a09070;line-height:1.5;">
                    You are receiving this email because you have an active OppDate account.
                  </p>
                  <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#6b5840;line-height:1.5;">
                    &copy; ${new Date().getFullYear()} OppDate &mdash; All rights reserved.
                  </p>
                </td>
                <td width="80" style="vertical-align:middle;text-align:right;">
                  <img src="${LOGO_URL}" alt="" width="64" height="64" style="display:block;border:0;opacity:0.5;" />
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

function heroBlock(char: string, bg: string, fg: string, heading: string, subtitle: string): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="padding:32px 36px 24px;">
  <tr>
    <td>
      <table cellpadding="0" cellspacing="0" border="0">
        <tr>
          ${iconCircle(char, bg, fg, 52)}
          <td style="vertical-align:middle;border-left:3px solid #ede8e1;padding-left:16px;">
            <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#1a1107;line-height:1.3;">${heading}</p>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#6b5840;">${subtitle}</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

function greeting(name: string): string {
  return `<p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:700;color:#1a1107;line-height:1.5;">Hi ${name},</p>`;
}

function ctaButton(label: string, url: string): string {
  return `<table cellpadding="0" cellspacing="0" border="0" align="center" style="margin:28px auto 0;">
    <tr>
      <td style="background:#c4881c;border-radius:8px;">
        <!--[if mso]>
        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${url}" style="width:220px;height:44px;" arcsize="18%" fillcolor="#c4881c" stroke="false">
        <v:textbox inset="0,0,0,0"><center style="font-family:Arial,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;">${label} &rarr;</center></v:textbox>
        </v:roundrect>
        <![endif]-->
        <!--[if !mso]><!-->
        <a href="${url}" target="_blank" style="display:inline-block;padding:14px 36px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;letter-spacing:0.3px;border-radius:8px;">${label} &rarr;</a>
        <!--<![endif]-->
      </td>
    </tr>
  </table>`;
}

function bodyText(html: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#3d2f1a;line-height:1.7;">${html}</div>`;
}

function highlight(text: string): string {
  return `<strong style="color:#1a1107;">${text}</strong>`;
}

function badge(text: string, color = "#22863a"): string {
  const bgMap: Record<string, string> = {
    "#22863a": "#e6f4ea",
    "#c4881c": "#fdf3e3",
    "#ef4444": "#fde8e8",
    "#1a1107": "#f5f0eb",
  };
  const bg = bgMap[color] || "#f5f0eb";
  return `<span style="display:inline-block;padding:4px 14px;background:${bg};border:1px solid ${color};border-radius:20px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;color:${color};letter-spacing:0.3px;vertical-align:middle;">${text}</span>`;
}

function calloutBlock(char: string, heading: string, text: string, color = "#c4881c"): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;">
  <tr>
    <td style="width:28px;vertical-align:top;padding-right:12px;">
      <div style="width:28px;height:28px;border-radius:6px;background:${color === "#c4881c" ? "#fdf3e3" : "#fde8e8"};text-align:center;line-height:28px;font-size:14px;color:${color};">${char}</div>
    </td>
    <td style="vertical-align:top;border-left:3px solid ${color};padding-left:14px;">
      <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;color:#1a1107;">${heading}</p>
      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#6b5840;line-height:1.6;">${text}</p>
    </td>
  </tr>
</table>`;
}

function receiptRow(label: string, value: string, isLast = false, mono = false): string {
  const border = isLast ? "" : "border-bottom:1px solid #ede8e1;";
  const valueStyle = mono
    ? "font-family:Consolas,'Courier New',monospace;font-size:12px;color:#6b5840;word-break:break-all;"
    : "font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;";
  return `<tr>
    <td style="padding:12px 8px;${border}font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#a09070;vertical-align:middle;width:110px;">${label}</td>
    <td style="padding:12px 0;${border}${valueStyle}font-weight:600;vertical-align:middle;">${value}</td>
  </tr>`;
}

const STATUS_LABEL: Record<string, string> = {
  eligibility_screening: "Eligibility Screening",
  document_collection: "Document Collection",
  awaiting_payment: "Awaiting Payment",
  payment_confirmed: "Payment Confirmed",
  submitted: "Application Submitted",
  under_review: "Under Review",
  decision_pending: "Decision Pending",
  accepted: "Accepted",
  rejected: "Not Selected",
  withdrawn: "Withdrawn",
};

function formatStatus(status: string): string {
  return (
    STATUS_LABEL[status] ??
    status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

const STATUS_CONTEXT: Record<string, string> = {
  payment_confirmed:
    "Your payment has been received and your application file has been opened. Our team will begin reviewing your documents shortly.",
  under_review:
    "Our team is actively reviewing your application. We will be in touch if we need anything further.",
  decision_pending:
    "Your application has completed our review process and a final decision is being made. We will notify you as soon as it is ready.",
  submitted:
    "Your application has been formally submitted to the opportunity provider on your behalf.",
  accepted:
    "Congratulations -- your application has been accepted. Please log in to your dashboard for the next steps.",
  rejected:
    "After careful review, we were unable to proceed with your application at this time. You can reach out to our team if you have questions.",
  withdrawn:
    "Your application has been marked as withdrawn. Please contact our team if this was done in error.",
};

export function applicationStatusEmail(
  userName: string,
  referenceId: string,
  newStatus: string,
): EmailParams {
  const label = formatStatus(newStatus);
  const context =
    STATUS_CONTEXT[newStatus] ??
    "Your application status has been updated. Log in to your dashboard to view the latest details.";
  const isDone = ["accepted", "rejected", "withdrawn"].includes(newStatus);

  const statusColor = newStatus === "accepted" ? "#22863a" : newStatus === "rejected" ? "#ef4444" : "#c4881c";
  const heroChar = newStatus === "accepted" ? "&#10003;" : "&#9993;";
  const heroBg = newStatus === "accepted" ? "#22863a" : "#fdf3e3";
  const heroFg = newStatus === "accepted" ? "#ffffff" : "#c4881c";
  const heroHeading = newStatus === "accepted" ? "Application Accepted" : newStatus === "rejected" ? "Application Update" : "Status Update";

  const body = `
    ${heroBlock(heroChar, heroBg, heroFg, heroHeading, `Your application ${referenceId} has been updated.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      <table cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 20px;">
        <tr>
          <td style="padding:0 16px 0 0;vertical-align:middle;">
            <span style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#6b5840;">Current status:</span>
          </td>
          <td style="vertical-align:middle;">
            ${badge(label, statusColor)}
          </td>
        </tr>
      </table>
      ${bodyText(`<p style="margin:0 0 16px;">${context}</p>`)}
      ${isDone ? "" : calloutBlock("&#9432;", "What happens next?", "If you have any questions, reply to your application message thread and our team will respond.")}
      ${ctaButton("View your application", `${WEB_URL}/applications`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: `[${referenceId}] Status update: ${label}`,
    html: layout(
      `Your application ${referenceId} status has been updated to: ${label}.`,
      body,
    ),
  };
}

export interface PaymentReceiptParams {
  userName: string;
  amount: string;
  purpose: string;
  referenceId?: string;
  gatewayPaymentId?: string;
  gateway?: string;
  date?: string;
}

export function paymentConfirmationEmail(
  params: PaymentReceiptParams,
): EmailParams {
  const {
    userName,
    amount,
    purpose,
    referenceId,
    gatewayPaymentId,
    gateway,
    date,
  } = params;
  const subject = referenceId
    ? `[${referenceId}] Payment confirmed`
    : "Payment confirmed";
  const displayDate =
    date ??
    new Date().toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  const GATEWAY_NAMES: Record<string, string> = {
    stripe: "Stripe",
    paystack: "Paystack",
    flutterwave: "Flutterwave",
    lemon_squeezy: "Lemon Squeezy",
  };
  const gatewayName = gateway ? (GATEWAY_NAMES[gateway] ?? gateway) : null;

  const rows = [
    referenceId ? receiptRow("Reference", referenceId) : "",
    receiptRow("Service", purpose),
    receiptRow("Amount", `<span style="font-size:16px;">${amount}</span>`),
    gatewayName ? receiptRow("Paid via", gatewayName) : "",
    gatewayPaymentId ? receiptRow("Transaction ID", gatewayPaymentId, false, true) : "",
    receiptRow("Date &amp; Time", displayDate, true),
  ].filter(Boolean).join("");

  const body = `
    ${heroBlock("&#10003;", "#22863a", "#ffffff", "Payment Successful", "Your transaction has been confirmed.")}

    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 8px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 24px;">We have received your payment for ${purpose}.</p>`)}
    </td></tr></table>

    <!-- Receipt card -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 24px 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #ede8e1;border-radius:10px;overflow:hidden;">
        <!-- Receipt header -->
        <tr>
          <td style="background:#fdf8f0;padding:18px 20px;border-bottom:1px solid #ede8e1;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="vertical-align:middle;">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="vertical-align:middle;padding-right:10px;">
                        <div style="width:28px;height:28px;border-radius:6px;background:#fdf3e3;border:1px solid #e4b86a;text-align:center;line-height:28px;font-size:14px;color:#c4881c;">&#9776;</div>
                      </td>
                      <td style="vertical-align:middle;">
                        <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:700;color:#1a1107;">Payment Receipt</p>
                        <p style="margin:2px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#a09070;text-transform:uppercase;letter-spacing:1px;">OppDate Payment Confirmation</p>
                      </td>
                    </tr>
                  </table>
                </td>
                <td style="vertical-align:middle;text-align:right;">
                  ${badge("Paid", "#22863a")}
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Receipt rows -->
        <tr>
          <td style="padding:4px 20px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              ${rows}
            </table>
          </td>
        </tr>

        <!-- Total bar -->
        <tr>
          <td style="background:#fdf3e3;padding:16px 20px;border-top:1px solid #ede8e1;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;color:#1a1107;">Total Paid</td>
                <td style="text-align:right;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#c4881c;">${amount}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td></tr></table>

    <!-- Callout + CTA -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${calloutBlock("&#9432;", "You're all set!", "Keep this email as your proof of payment. You can access your account and continue your journey through your dashboard.")}
      ${ctaButton("Go to your dashboard", `${WEB_URL}/dashboard`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject,
    html: layout(`Payment of ${amount} confirmed for ${purpose}.`, body),
  };
}

export function consultationBookingEmail(
  userName: string,
  date: string,
  duration: number,
): EmailParams {
  const body = `
    ${heroBlock("&#128337;", "#fdf3e3", "#c4881c", "Booking Confirmed", `Your ${duration}-minute Strategy Session is scheduled.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 20px;">Your ${highlight(`${duration}-minute Strategy Session`)} has been confirmed.</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #ede8e1;border-radius:10px;overflow:hidden;margin:0 0 24px;">
        <tr><td style="background:#fdf8f0;padding:16px 20px;border-bottom:1px solid #ede8e1;">
          <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:700;color:#1a1107;">Session Details</p>
        </td></tr>
        <tr><td style="padding:16px 20px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            ${receiptRow("Date &amp; time", date)}
            ${receiptRow("Duration", `${duration} minutes`, true)}
          </table>
        </td></tr>
      </table>

      ${calloutBlock("&#9432;", "What happens next?", "The meeting link will be sent to you before your session. You can also view your booking details in your dashboard.")}
      ${ctaButton("View booking details", `${WEB_URL}/consultations`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "Strategy Session booking confirmed",
    html: layout(
      `Your ${duration}-minute Strategy Session has been confirmed for ${date}.`,
      body,
    ),
  };
}

export function mentorshipWelcomeEmail(
  userName: string,
  mentorName: string,
): EmailParams {
  const body = `
    ${heroBlock("&#9733;", "#fdf3e3", "#c4881c", "Mentorship Active", "Your 30-Day Guidance membership has started.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">Your 30-Day Guidance membership is now active. Welcome.</p>
        <p style="margin:0 0 20px;">You have been matched with ${highlight(mentorName)}, who will be supporting you over the next 30 days.</p>
        <p style="margin:0;">Head to your messages to introduce yourself and discuss how you would like to structure your sessions together.</p>
      `)}
      ${ctaButton("Message your mentor", `${WEB_URL}/messages`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "Your 30-Day Guidance membership is active",
    html: layout(
      `You have been matched with ${mentorName}. Your mentorship begins now.`,
      body,
    ),
  };
}

export function newMessageEmail(userName: string): EmailParams {
  const body = `
    ${heroBlock("&#9993;", "#fdf3e3", "#c4881c", "New Message", "The OppDate team has sent you a message.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">The OppDate team has sent you a new message regarding your application.</p>
        <p style="margin:0;">Log in to your dashboard to read and respond. Timely replies help keep your application moving forward.</p>
      `)}
      ${ctaButton("Read the message", `${WEB_URL}/messages`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "New message from the OppDate team",
    html: layout(
      "The OppDate team has sent you a new message. Log in to read and reply.",
      body,
    ),
  };
}

export function deadlineReminderEmail(
  userName: string,
  oppTitle: string,
  daysLeft: number,
): EmailParams {
  const urgency = daysLeft <= 2;
  const dayWord = daysLeft === 1 ? "day" : "days";

  const body = `
    ${heroBlock("&#9888;", urgency ? "#fde8e8" : "#fdf3e3", urgency ? "#ef4444" : "#c4881c", urgency ? "Urgent Reminder" : "Deadline Reminder", `${daysLeft} ${dayWord} remaining for ${oppTitle}.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 20px;">This is a reminder that the deadline for an opportunity you are tracking is coming up.</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${urgency ? "#fca5a5" : "#ede8e1"};border-radius:10px;overflow:hidden;margin:0 0 24px;">
        <tr><td style="background:${urgency ? "#fef2f2" : "#fdf8f0"};padding:18px 20px;">
          <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:700;color:#1a1107;">${oppTitle}</p>
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${urgency ? "#b91c1c" : "#6b5840"};">
            Deadline in ${highlight(`${daysLeft} ${dayWord}`)}
            ${urgency ? " -- act now" : ""}
          </p>
        </td></tr>
      </table>

      ${bodyText(`<p style="margin:0;">Log in to check your application status and ensure everything is in order before the deadline closes.</p>`)}
      ${ctaButton("Check your application", `${WEB_URL}/applications`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: `Deadline in ${daysLeft} ${dayWord}: ${oppTitle}`,
    html: layout(
      `The deadline for "${oppTitle}" is in ${daysLeft} ${dayWord}. Make sure your application is ready.`,
      body,
    ),
  };
}

export function savedSearchAlertEmail(
  userName: string,
  searchName: string,
  matches: { title: string }[],
): EmailParams {
  const shown = matches.slice(0, 5);
  const extra =
    matches.length > 5
      ? `<p style="margin:12px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">...and ${matches.length - 5} more new matches.</p>`
      : "";
  const listItems = shown
    .map(
      (m, i) =>
        `<tr><td style="padding:10px 0;${i < shown.length - 1 ? "border-bottom:1px solid #ede8e1;" : ""}font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#3d2f1a;">${m.title}</td></tr>`,
    )
    .join("");

  const body = `
    ${heroBlock("&#128269;", "#fdf3e3", "#c4881c", `${matches.length} New Match${matches.length === 1 ? "" : "es"}`, `New opportunities matching "${searchName}".`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 20px;">We found new opportunities matching your saved search ${highlight(`"${searchName}"`)}.</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #ede8e1;border-radius:10px;overflow:hidden;margin:0 0 20px;">
        <tr><td style="background:#fdf8f0;padding:14px 20px;border-bottom:1px solid #ede8e1;">
          <span style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;color:#1a1107;">Matching opportunities</span>
        </td></tr>
        <tr><td style="padding:4px 20px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            ${listItems}
          </table>
        </td></tr>
      </table>
      ${extra}

      ${bodyText(`<p style="margin:0;">Log in to view the full listings and start your applications before the deadlines close.</p>`)}
      ${ctaButton("Browse new matches", `${WEB_URL}/opportunities`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: `${matches.length} new match${matches.length === 1 ? "" : "es"} for "${searchName}"`,
    html: layout(
      `${matches.length} new opportunities match your saved search "${searchName}".`,
      body,
    ),
  };
}

export function securityAlertEmail(
  userName: string,
  event: string,
): EmailParams {
  const body = `
    ${heroBlock("&#9888;", "#fef9e7", "#d97706", "Security Notice", "We detected activity on your account.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 20px;">We detected the following activity on your OppDate account:</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #fcd34d;border-radius:10px;overflow:hidden;margin:0 0 24px;">
        <tr><td style="background:#fefce8;padding:18px 20px;">
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#713f12;font-weight:600;">${event}</p>
        </td></tr>
      </table>

      ${bodyText(`
        <p style="margin:0 0 16px;">If this was you, no further action is needed.</p>
        <p style="margin:0;">If you do not recognise this activity, change your password immediately and contact our support team at <a href="mailto:${process.env.SUPPORT_EMAIL || "support@oppdate.app"}" style="color:#c4881c;text-decoration:none;font-weight:600;">${process.env.SUPPORT_EMAIL || "support@oppdate.app"}</a>.</p>
      `)}
      ${ctaButton("Secure your account", `${WEB_URL}/settings`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "OppDate account security notice",
    html: layout("We detected new activity on your OppDate account.", body),
  };
}

export function welcomeEmail(userName: string): EmailParams {
  const body = `
    ${heroBlock("&#10003;", "#22863a", "#ffffff", "Welcome to OppDate", "Your account is set up and ready to go.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 20px;">Here is what you can do from your dashboard:</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #ede8e1;border-radius:10px;overflow:hidden;margin:0 0 24px;">
        <tr>
          <td style="padding:14px 20px;background:#fdf8f0;border-bottom:1px solid #ede8e1;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">Browse opportunities</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Scholarships, grants, fellowships, and more -- filtered to what matters to you.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 20px;background:#ffffff;border-bottom:1px solid #ede8e1;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">Save and track</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Bookmark opportunities, set up search alerts, and never miss a deadline.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 20px;background:#fdf8f0;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">Apply with support</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Upload your documents once and use OppDate Apply when you are ready for hands-on help.</p>
          </td>
        </tr>
      </table>

      ${bodyText(`<p style="margin:0;">Start by completing your profile -- it helps us surface the most relevant opportunities for you.</p>`)}
      ${ctaButton("Go to your dashboard", `${WEB_URL}/dashboard`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "Welcome to OppDate",
    html: layout("Your OppDate account is ready. Start exploring opportunities.", body),
  };
}

export function passwordResetEmail(
  userName: string,
  resetLink: string,
  expiry: string,
): EmailParams {
  const body = `
    ${heroBlock("&#128273;", "#fdf3e3", "#c4881c", "Password Reset", "A password reset was requested for your account.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">We received a request to reset the password on your OppDate account.</p>
        <p style="margin:0 0 16px;">Click the button below to choose a new password. This link expires in ${highlight(expiry)}.</p>
      `)}
      ${ctaButton("Reset your password", resetLink)}
      ${bodyText(`
        <p style="margin:24px 0 0;font-size:13px;color:#6b5840;">If you did not request this, you can safely ignore this email. Your password will remain unchanged.</p>
      `)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "Reset your OppDate password",
    html: layout("A password reset was requested for your OppDate account.", body),
  };
}

export function subscriptionExpiryWarningEmail(
  userName: string,
  daysLeft: number,
): EmailParams {
  const dayWord = daysLeft === 1 ? "day" : "days";
  const body = `
    ${heroBlock("&#9733;", "#fdf3e3", "#c4881c", "Subscription Expiring", `Your Premium access expires in ${daysLeft} ${dayWord}.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`<p style="margin:0 0 20px;">Your OppDate Premium subscription expires in ${highlight(`${daysLeft} ${dayWord}`)}.</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #ede8e1;border-radius:10px;overflow:hidden;margin:0 0 24px;">
        <tr><td style="background:#fdf8f0;padding:18px 20px;">
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#6b3f0a;line-height:1.6;">After your subscription ends, you will lose access to premium opportunity listings, priority application support, and AI-powered recommendations.</p>
        </td></tr>
      </table>

      ${bodyText(`<p style="margin:0;">Renew now to keep your access uninterrupted.</p>`)}
      ${ctaButton("Renew your subscription", `${WEB_URL}/pricing`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: `Your OppDate Premium expires in ${daysLeft} ${dayWord}`,
    html: layout(`Your Premium subscription expires in ${daysLeft} ${dayWord}. Renew to keep access.`, body),
  };
}

export function subscriptionExpiredEmail(userName: string): EmailParams {
  const body = `
    ${heroBlock("&#9733;", "#f5f0eb", "#a09070", "Subscription Expired", "Your Premium membership has ended.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">Your OppDate Premium subscription has expired.</p>
        <p style="margin:0 0 16px;">You still have access to your account, saved opportunities, and documents. However, premium features -- including full opportunity listings, priority support, and AI recommendations -- are no longer available.</p>
        <p style="margin:0;">Reactivate any time to pick up where you left off.</p>
      `)}
      ${ctaButton("Reactivate Premium", `${WEB_URL}/pricing`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "Your OppDate Premium subscription has expired",
    html: layout("Your Premium subscription has ended. Reactivate to regain full access.", body),
  };
}

export function premiumGrantedEmail(
  userName: string,
  plan: 'monthly' | 'yearly',
  premiumUntil: Date,
): EmailParams {
  const planLabel = plan === 'yearly' ? '12 months' : '30 days'
  const expiryStr = premiumUntil.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const body = `
    <!-- Celebration hero -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:linear-gradient(135deg,#1a1107 0%,#2d1a08 50%,#1a1107 100%);">
      <tr><td style="padding:40px 36px 32px;text-align:center;">
        <div style="font-size:48px;line-height:1;margin:0 0 16px;color:#e4b86a;">&#9733;</div>
        <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;color:#e4b86a;line-height:1.3;">You are now Premium</p>
        <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#c4a060;">Congratulations, ${userName}! Full access has been unlocked.</p>
      </td></tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:28px 36px 32px;">
      ${bodyText(`<p style="margin:0 0 20px;">We are thrilled to let you know that your OppDate account has been upgraded to <strong style="color:#c4881c;">Premium</strong>. This is on us -- enjoy every bit of it.</p>`)}

      <!-- Plan details card -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:2px solid #e4b86a;border-radius:12px;overflow:hidden;margin:0 0 24px;">
        <tr><td style="background:linear-gradient(135deg,#fdf8f0,#fef6e8);padding:20px 24px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#a09070;padding:0 0 8px;">PLAN</td>
              <td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#a09070;padding:0 0 8px;text-align:right;">VALID UNTIL</td>
            </tr>
            <tr>
              <td style="font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:700;color:#1a1107;">Premium (${planLabel})</td>
              <td style="font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:700;color:#1a1107;text-align:right;">${expiryStr}</td>
            </tr>
          </table>
        </td></tr>
      </table>

      ${bodyText(`<p style="margin:0 0 6px;font-weight:700;color:#1a1107;">What you now have access to:</p>`)}

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #ede8e1;border-radius:10px;overflow:hidden;margin:8px 0 24px;">
        <tr>
          <td style="padding:14px 20px;background:#fdf8f0;border-bottom:1px solid #ede8e1;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">&#10003; Full opportunity listings</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Access every scholarship, fellowship, grant, and program on the platform.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 20px;background:#ffffff;border-bottom:1px solid #ede8e1;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">&#10003; Priority application support</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Get hands-on help from the OppDate team throughout the application process.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 20px;background:#fdf8f0;border-bottom:1px solid #ede8e1;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">&#10003; AI-powered recommendations</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Smart matching that surfaces the most relevant opportunities for your profile.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 20px;background:#ffffff;">
            <strong style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1107;">&#10003; Deadline alerts and saved searches</strong>
            <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#6b5840;">Never miss an opportunity with personalized reminders and search notifications.</p>
          </td>
        </tr>
      </table>

      ${bodyText(`<p style="margin:0;">Head to your dashboard to start exploring everything Premium has to offer.</p>`)}
      ${ctaButton("Explore your dashboard", `${WEB_URL}/dashboard`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: "You have been upgraded to OppDate Premium!",
    html: layout(`Congratulations, ${userName}! Your OppDate account has been upgraded to Premium.`, body),
  };
}

export function adminInviteEmail(
  name: string,
  inviteLink: string,
): EmailParams {
  const body = `
    ${heroBlock("&#9733;", "#fdf3e3", "#c4881c", "Admin Invitation", "You have been invited to the OppDate admin panel.")}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(name)}
      ${bodyText(`
        <p style="margin:0 0 16px;">Click the button below to set your password and activate your account.</p>
        <p style="margin:0 0 16px;">This link expires in 48 hours. If you did not expect this invitation, you can ignore this email.</p>
      `)}
      ${ctaButton("Accept invite", inviteLink)}
    </td></tr></table>
  `;
  return {
    to: "",
    subject: "You have been invited to the OppDate admin panel",
    html: layout("Your OppDate admin invitation", body),
  };
}

export function withdrawalPrePaymentEmail(
  userName: string,
  oppTitle: string,
): EmailParams {
  const body = `
    ${heroBlock("&#9888;", "#fdf3e3", "#c4881c", "Application Withdrawn", `Your application for ${oppTitle} has been withdrawn.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">We noticed you withdrew your application for ${highlight(oppTitle)} before completing the payment step.</p>
        <p style="margin:0 0 16px;">If you changed your mind or ran into an issue during the process, we would love to hear about it. Your feedback helps us improve the experience for everyone.</p>
        <p style="margin:0 0 16px;">If you are still interested in this opportunity, you can start a new application any time before the deadline closes.</p>
      `)}
      ${calloutBlock("&#9432;", "Need help?", `If you experienced a technical issue or have questions about the application process, reach out to us at <a href="mailto:${process.env.SUPPORT_EMAIL || "support@oppdate.app"}" style="color:#c4881c;text-decoration:none;font-weight:600;">${process.env.SUPPORT_EMAIL || "support@oppdate.app"}</a>.`)}
      ${ctaButton("Browse opportunities", `${WEB_URL}/opportunities`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: `Application withdrawn: ${oppTitle}`,
    html: layout(
      `Your application for ${oppTitle} has been withdrawn.`,
      body,
    ),
  };
}

export function withdrawalPostPaymentEmail(
  userName: string,
  oppTitle: string,
  referenceId: string,
): EmailParams {
  const body = `
    ${heroBlock("&#9888;", "#fde8e8", "#ef4444", "Application Withdrawn", `Your application ${referenceId} has been withdrawn.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(userName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">We are sorry to see you withdraw your application for ${highlight(oppTitle)} (${highlight(referenceId)}).</p>
        <p style="margin:0 0 16px;">If there is anything we could have done differently, or if you have any concerns about the process, we would really appreciate hearing from you. Your experience matters to us.</p>
        <p style="margin:0 0 16px;">If this was done in error, please contact our team as soon as possible and we will do our best to assist you.</p>
      `)}
      ${calloutBlock("&#9432;", "What about my payment?", `If you have questions about your payment or need to request a review, reach out to our team at <a href="mailto:${process.env.SUPPORT_EMAIL || "support@oppdate.app"}" style="color:#c4881c;text-decoration:none;font-weight:600;">${process.env.SUPPORT_EMAIL || "support@oppdate.app"}</a>.`)}
      ${ctaButton("Explore more opportunities", `${WEB_URL}/opportunities`)}
    </td></tr></table>
  `;

  return {
    to: "",
    subject: `[${referenceId}] Application withdrawn: ${oppTitle}`,
    html: layout(
      `Your application ${referenceId} for ${oppTitle} has been withdrawn.`,
      body,
    ),
  };
}

export function assignmentNotificationEmail(
  assigneeName: string,
  type: 'application' | 'mentorship',
  contextLabel: string,
  userName: string,
): EmailParams {
  const typeLabel = type === 'application' ? 'Application' : 'Mentorship';
  const dashboardUrl = `${WEB_URL}/admin`;
  const body = `
    ${heroBlock("&#10132;", "#fdf3e3", "#c4881c", `${typeLabel} Assigned`, `You have been assigned a new ${type}.`)}
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 36px 32px;">
      ${greeting(assigneeName)}
      ${bodyText(`
        <p style="margin:0 0 16px;">You have been assigned to handle <strong>${userName}</strong>'s ${type}${contextLabel ? ` for <strong>${contextLabel}</strong>` : ''}.</p>
        <p style="margin:0 0 16px;">Log in to the admin panel to review the details and take action.</p>
      `)}
      ${ctaButton("Open admin panel", dashboardUrl)}
    </td></tr></table>
  `;
  return {
    to: "",
    subject: `New ${type} assignment: ${userName}`,
    html: layout(`You have been assigned a ${type}`, body),
  };
}

// ─── NEWSLETTER EDITION TEMPLATE ─────────────────────────────────────────────
// Separate editorial layout, distinct from transactional email wrapper

interface NewsletterBlogPost {
  title: string;
  excerpt: string;
  coverImageUrl: string;
  slug: string;
  webUrl: string;
}

interface NewsletterEditionParams {
  subject: string;
  bodyHtml: string;
  preheaderText: string;
  unsubscribeUrl: string;
  trackingPixelUrl: string;
  blogPost?: NewsletterBlogPost;
}

export function newsletterEditionEmail(params: NewsletterEditionParams): { subject: string; html: string } {
  const { subject, bodyHtml, preheaderText, unsubscribeUrl, trackingPixelUrl, blogPost } = params;
  const webUrl = blogPost?.webUrl || WEB_URL;

  const now = new Date();
  const editionDate = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const blogPostSection = blogPost ? `
    <!-- Featured article card -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
      <tr>
        <td style="padding:0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fdf7f2;border-radius:12px;overflow:hidden;border:1px solid #f0e6d9;">
            ${blogPost.coverImageUrl ? `<tr>
              <td style="padding:0;">
                <a href="${webUrl}/blog/${blogPost.slug}" style="text-decoration:none;">
                  <img src="${blogPost.coverImageUrl}" alt="${blogPost.title}" width="520" style="display:block;width:100%;max-width:520px;height:auto;border:0;" />
                </a>
              </td>
            </tr>` : ''}
            <tr>
              <td style="padding:24px 28px;">
                <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#c4881c;font-weight:700;">Featured article</p>
                <a href="${webUrl}/blog/${blogPost.slug}" style="text-decoration:none;">
                  <h3 style="margin:0 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.3;color:#1a0a00;">${blogPost.title}</h3>
                </a>
                <p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#5a4a3a;">${blogPost.excerpt}</p>
                <a href="${webUrl}/blog/${blogPost.slug}" style="display:inline-block;padding:10px 24px;background:#c4881c;color:#ffffff;border-radius:8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;text-decoration:none;">Read on the blog</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  ` : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="X-UA-Compatible" content="IE=edge" />
<title>${subject}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<![endif]-->
</head>
<body style="margin:0;padding:0;background:#1a0a00;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">

<!-- preheader -->
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheaderText}&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;&nbsp;&#847;</div>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#1a0a00;">
  <tr>
    <td align="center" style="padding:0;">

      <!-- Dark header band -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#1a0a00;">
        <tr>
          <td align="center" style="padding:40px 16px 32px;">
            <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">
              <tr>
                <td align="center" style="padding:0 0 20px;">
                  <table cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="vertical-align:middle;padding-right:14px;">
                        <img src="${LOGO_URL}" alt="OppDate" width="40" height="40" style="display:block;border:0;" />
                      </td>
                      <td style="vertical-align:middle;border-left:2px solid rgba(196,136,28,0.4);padding-left:14px;">
                        <img src="${WORDMARK_URL}" alt="OppDate" height="24" style="display:block;border:0;height:24px;width:auto;" />
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td align="center" style="padding:0;">
                  <h1 style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:#ffffff;font-weight:700;">${subject}</h1>
                  <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:rgba(255,255,255,0.5);letter-spacing:0.5px;">${editionDate}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Ginger accent bar -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="height:3px;background:linear-gradient(90deg,#7a2d05,#c4881c,#e4b86a,#c4881c,#7a2d05);font-size:0;line-height:0;">&nbsp;</td>
        </tr>
      </table>

      <!-- White content card -->
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#ffffff;">
        <tr>
          <td style="padding:40px 40px 20px;">
            <!-- Editorial body content -->
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.7;color:#2a1a0a;">
              ${bodyHtml}
            </div>

            ${blogPostSection}
          </td>
        </tr>

        <!-- Divider -->
        <tr>
          <td style="padding:0 40px;">
            <div style="height:1px;background:linear-gradient(90deg,transparent,#e8d5c0,transparent);"></div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:28px 40px 36px;">
            <!-- Social links -->
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="padding:0 0 20px;">
                  <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#c4881c;font-style:italic;font-weight:700;">Stay OppDated.</p>
                </td>
              </tr>
            </table>

            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="padding:0 0 16px;">
                  <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#9a8a7a;">
                    You are receiving this because you subscribed to the OppDate newsletter.<br />
                    <a href="${unsubscribeUrl}" style="color:#c4881c;text-decoration:underline;">Unsubscribe</a>
                    &nbsp;&middot;&nbsp;
                    <a href="${webUrl}" style="color:#c4881c;text-decoration:underline;">Visit OppDate</a>
                  </p>
                </td>
              </tr>
              <tr>
                <td align="center">
                  <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#b8a898;">
                    &copy; ${now.getFullYear()} OppDate. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

    </td>
  </tr>
</table>

${trackingPixelUrl ? `<img src="${trackingPixelUrl}" alt="" width="1" height="1" style="display:none;border:0;" />` : ''}
</body>
</html>`;

  return { subject, html };
}
