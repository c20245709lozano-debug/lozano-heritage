import { Resend } from "resend";

export const prerender = false;

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

export async function POST({ request, redirect }) {
  try {
    const formData = await request.formData();

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const website = String(formData.get("website") ?? "").trim();

    // Honeypot: quietly reject automated spam.
    if (website) {
      return redirect("/thanks", 303);
    }

    // Validate submitted information.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !name ||
      name.length > 100 ||
      !emailPattern.test(email) ||
      email.length > 254 ||
      !message ||
      message.length > 10000 ||
      message.split(/\s+/).filter(Boolean).length > 1000
    ) {
      return redirect("/error", 303);
    }

    // Read private environment variables.
    const apiKey = import.meta.env.RESEND_API_KEY;
    const recipient = import.meta.env.CONTACT_TO_EMAIL;

    if (!apiKey || !recipient) {
      console.error("Resend environment variables are missing.");
      return redirect("/error", 303);
    }

    const resend = new Resend(apiKey);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

    const { error } = await resend.emails.send({
      from: "Victorias City Tourism Guide <onboarding@resend.dev>",
      to: [recipient],
      replyTo: email,
      subject: `New Tourism Inquiry from ${name}`,
      text: `VICTORIAS CITY | HERITAGE & TOURISM GUIDE

NEW TOURISM INQUIRY

Name: ${name}
Email: ${email}

Message:
${message}`,
      html: `
        <div style="margin:0;padding:32px 16px;background-color:#f3e8d2;font-family:Arial,sans-serif;color:#242321;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;border-collapse:collapse;background-color:#fbf7ef;border:1px solid #dfd3c0;">
            <tr>
              <td style="padding:28px 32px;background-color:#8e252b;color:#f3e8d2;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="width:44px;height:44px;text-align:center;vertical-align:middle;background-color:#f3e8d2;color:#8e252b;font-family:Georgia,'Times New Roman',serif;font-size:23px;">V.</td>
                    <td style="padding-left:14px;vertical-align:middle;">
                      <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.2;">Victorias City</div>
                      <div style="padding-top:4px;font-size:9px;letter-spacing:2px;">HERITAGE &amp; TOURISM GUIDE</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 10px;color:#8e252b;font-size:10px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">New message</p>
                <h1 style="margin:0 0 24px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:normal;line-height:1.2;color:#242321;">Tourism inquiry</h1>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;background-color:#f3e8d2;">
                  <tr>
                    <td style="padding:16px 18px;border-bottom:1px solid #dfd3c0;">
                      <div style="margin-bottom:5px;color:#766b5b;font-size:10px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">From</div>
                      <div style="font-size:15px;line-height:1.5;color:#242321;">${safeName}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 18px;">
                      <div style="margin-bottom:5px;color:#766b5b;font-size:10px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Email address</div>
                      <div style="font-size:15px;line-height:1.5;"><a href="mailto:${safeEmail}" style="color:#8e252b;text-decoration:underline;">${safeEmail}</a></div>
                    </td>
                  </tr>
                </table>
                <div style="margin-top:24px;padding:20px;border-left:3px solid #c99a3b;background-color:#ffffff;">
                  <div style="margin-bottom:10px;color:#766b5b;font-size:10px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Message</div>
                  <div style="font-size:15px;line-height:1.7;color:#242321;overflow-wrap:anywhere;">${safeMessage}</div>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;border-top:1px solid #dfd3c0;color:#766b5b;font-size:11px;line-height:1.5;">
                Sent from the Victorias City Heritage &amp; Tourism Guide contact form.
              </td>
            </tr>
          </table>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return redirect("/error", 303);
    }

    return redirect("/thanks", 303);
  } catch (error) {
    console.error("Contact form submission failed:", error);
    return redirect("/error", 303);
  }
}
