/**
 * Email transport configuration (Nodemailer).
 * Configures the SMTP transport used for sending notification emails.
 * Placeholder — Nodemailer integration will be implemented in a later step.
 */

let transporter: {
  verify: () => Promise<boolean>;
  sendMail: (options: any) => Promise<any>;
} | null = null;

/**
 * Get or create the mail transporter instance.
 * Placeholder implementation — actual Nodemailer transport will be wired later.
 */
export function getMailTransporter(): {
  verify: () => Promise<boolean>;
  sendMail: (options: any) => Promise<any>;
} {
  if (transporter) {
    return transporter;
  }

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP_HOST, SMTP_USER, and SMTP_PASS environment variables are required for email"
    );
  }

  transporter = {
    verify: async () => {
      // Placeholder verification
      return true;
    },
    sendMail: async (_options: any) => {
      // Placeholder sendMail
      return { accepted: [], rejected: [] };
    },
  };

  return transporter;
}

/**
 * Verify the mail transporter connection.
 * Returns true if the connection is valid.
 */
export async function verifyMailConnection(): Promise<boolean> {
  try {
    const transport = getMailTransporter();
    return await transport.verify();
  } catch (error) {
    console.error("Mail transporter verification failed:", error);
    return false;
  }
}

export default { getMailTransporter, verifyMailConnection };
