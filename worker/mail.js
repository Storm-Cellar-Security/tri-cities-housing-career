// Sends plain-text email through Resend (https://resend.com).
// If RESEND_API_KEY or MAIL_FROM is not set, mail is skipped quietly so the
// rest of the app still works while you set things up.

function oneLine(s) {
  return String(s).replace(/[\r\n]+/g, " ").slice(0, 200);
}

export function teamAddresses(env) {
  return (env.ALERT_EMAILS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function appUrl(env, request) {
  return (env.APP_URL || new URL(request.url).origin).replace(/\/+$/, "");
}

export async function sendMail(env, { to, subject, text }) {
  const recipients = Array.isArray(to) ? to : [to];
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || recipients.length === 0) {
    console.log("mail skipped (not configured):", oneLine(subject));
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: env.MAIL_FROM, to: recipients, subject: oneLine(subject), text }),
    });
    if (!res.ok) console.error("mail failed", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("mail error", err);
    return false;
  }
}
