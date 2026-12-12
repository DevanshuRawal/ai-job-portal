export interface ApplicationStatusEmailParams {
  to: string;
  candidateName?: string | null;
  jobTitle: string;
  company: string;
  status: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider?: "resend" | "console-fallback";
  reason?: string;
}

export async function sendApplicationStatusEmail({
  to,
  candidateName,
  jobTitle,
  company,
  status,
}: ApplicationStatusEmailParams): Promise<EmailSendResult> {
  if (!to) return { sent: false, reason: "Missing recipient email" };

  const subject = `Application Update: ${jobTitle} at ${company} — ${status}`;
  const text = `Hi ${candidateName || "Candidate"},\n\nYour application for ${jobTitle} at ${company} has been updated to: ${status}.\n\nBest regards,\nAI Job Portal Team`;

  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "noreply@example.com",
        to,
        subject,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { sent: false, reason: errText };
    }
    return { sent: true, provider: "resend" };
  }

  console.info("[Email Preview]", { to, subject });
  return { sent: true, provider: "console-fallback" };
}
