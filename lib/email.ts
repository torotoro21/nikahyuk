export interface SendPasswordResetEmailInput {
  to: string;
  name: string;
  resetUrl: string;
}

export async function sendPasswordResetEmail(
  input: SendPasswordResetEmailInput
): Promise<{ delivered: "resend" | "console" }> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (
    process.env.EMAIL_FROM || "NikahYuk <onboarding@resend.dev>"
  ).trim();

  if (!apiKey) {
    console.info(
      `[NikahYuk Auth] Password reset link for ${input.to}: ${input.resetUrl}`
    );
    return { delivered: "console" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: "Reset your NikahYuk password",
      text: [
        `Hi ${input.name},`,
        "",
        "We received a request to reset your NikahYuk password.",
        `Open this link within 30 minutes to set a new password: ${input.resetUrl}`,
        "",
        "If you did not request this, you can safely ignore this email.",
      ].join("\n"),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1D1D1F;">
          <h2 style="margin: 0 0 12px; font-size: 20px;">Reset your NikahYuk password</h2>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #52525B;">
            Hi ${input.name}, we received a request to reset your password. This link expires in 30 minutes.
          </p>
          <p style="margin: 24px 0;">
            <a href="${input.resetUrl}" style="display: inline-block; background: #1D1D1F; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 12px; font-size: 14px; font-weight: 600;">
              Reset Password
            </a>
          </p>
          <p style="margin: 16px 0 0; font-size: 12px; color: #71717A;">
            If you did not request this, you can safely ignore this email.
          </p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errText}`);
  }

  return { delivered: "resend" };
}
