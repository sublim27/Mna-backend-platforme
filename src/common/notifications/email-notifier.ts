type IncidentEmailPayload = {
  incidentId: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  recipients: string[];
};

type NotifyResult =
  | { sent: true; count: number }
  | { sent: false; reason: string };

function getBaseUrl() {
  return process.env.APP_URL?.trim() || process.env.FRONTEND_URL?.trim() || 'http://localhost:5173';
}

function buildIncidentUrl(incidentId: string) {
  return `${getBaseUrl().replace(/\/$/, '')}/incidents?incident=${encodeURIComponent(incidentId)}`;
}

function sanitizeRecipients(recipients: string[]) {
  return Array.from(
    new Set(
      recipients
        .map((value) => value.trim().toLowerCase())
        .filter((value) => value.length > 3 && value.includes('@')),
    ),
  );
}

export async function sendIncidentCreatedEmail(payload: IncidentEmailPayload): Promise<NotifyResult> {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT ?? 587);
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'no-reply@siem.local';
  const recipients = sanitizeRecipients(payload.recipients);

  if (!smtpHost || !smtpUser || !smtpPass) {
    return { sent: false, reason: 'SMTP is not configured (SMTP_HOST/SMTP_USER/SMTP_PASS)' };
  }

  if (recipients.length === 0) {
    return { sent: false, reason: 'No valid recipients found' };
  }

  try {
    const importer = new Function('return import("nodemailer")');
    const nodemailer = (await importer()) as {
      createTransport: (config: Record<string, unknown>) => {
        sendMail: (message: Record<string, unknown>) => Promise<unknown>;
      };
    };

    const secure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;
    const incidentUrl = buildIncidentUrl(payload.incidentId);

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const subject = `[SIEM] New Incident: ${payload.title} (${payload.severity.toUpperCase()})`;
    const text = [
      'A new incident has been created in SIEM.',
      '',
      `Title: ${payload.title}`,
      `Severity: ${payload.severity}`,
      `Status: ${payload.status}`,
      '',
      `Description: ${payload.description}`,
      '',
      `Open incident: ${incidentUrl}`,
    ].join('\n');

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.5;color:#0f172a">
        <h2 style="margin:0 0 10px">New SIEM Incident</h2>
        <p style="margin:0 0 10px">A new incident has been created.</p>
        <ul style="padding-left:18px">
          <li><strong>Title:</strong> ${payload.title}</li>
          <li><strong>Severity:</strong> ${payload.severity}</li>
          <li><strong>Status:</strong> ${payload.status}</li>
        </ul>
        <p style="margin:10px 0"><strong>Description:</strong><br/>${payload.description.replace(/\n/g, '<br/>')}</p>
        <p style="margin:16px 0">
          <a href="${incidentUrl}" style="background:#1AABBA;color:#fff;padding:8px 12px;border-radius:6px;text-decoration:none">
            Open Incident
          </a>
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: smtpFrom,
      to: recipients.join(', '),
      subject,
      text,
      html,
    });

    return { sent: true, count: recipients.length };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown email error';
    return { sent: false, reason: message };
  }
}

