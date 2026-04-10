import nodemailer from "nodemailer";

export type EmailDeliveryStatus = "queued" | "sent" | "failed";

interface SendSmtpEmailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

interface SendSmtpEmailResult {
  status: EmailDeliveryStatus;
  messageId?: string;
  error?: string;
}

let smtpTransporter: nodemailer.Transporter | null = null;

function getMailerFromAddress(): string {
  return process.env.SMTP_FROM || process.env.ADMIN_EMAIL || "no-reply@localhost";
}

function getSmtpPort(): number {
  return Number(process.env.SMTP_PORT || 587);
}

function isSmtpSecure(): boolean {
  const configured = process.env.SMTP_SECURE;
  if (configured === "true" || configured === "1") return true;
  if (configured === "false" || configured === "0") return false;
  return getSmtpPort() === 465;
}

function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function getTransporter(): Promise<nodemailer.Transporter> {
  if (smtpTransporter) {
    return smtpTransporter;
  }

  smtpTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: getSmtpPort(),
    secure: isSmtpSecure(),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return smtpTransporter;
}

export async function sendSmtpEmail(input: SendSmtpEmailInput): Promise<SendSmtpEmailResult> {
  if (!isSmtpConfigured()) {
    return {
      status: "queued",
      error: "SMTP is not configured. Configure SMTP_* env vars.",
    };
  }

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: getMailerFromAddress(),
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });

    return {
      status: "sent",
      messageId: info.messageId,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "SMTP send failed";
    return {
      status: "failed",
      error: message,
    };
  }
}
