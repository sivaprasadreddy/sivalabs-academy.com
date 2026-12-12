const maxBodyBytes = 32 * 1024;

function error(message, status) {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function readFields(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) return new URLSearchParams(text + decoder.decode());

    size += value.byteLength;
    if (size > maxBodyBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return error("Please submit the enquiry from the contact page.", 403);
  }

  const contentType = request.headers.get("Content-Type")?.split(";")[0].trim();
  if (contentType !== "application/x-www-form-urlencoded" || !request.body) {
    return error("Submit the form from the contact page.", 415);
  }

  const fields = await readFields(request.body);
  if (!fields) return error("The enquiry is too large. Shorten your message and try again.", 413);
  if (fields.get("website")) return error("The enquiry could not be accepted.", 400);

  const name = fields.get("name")?.trim();
  const email = fields.get("email")?.trim();
  const course = fields.get("course")?.trim() || "General enquiry";
  const message = fields.get("message")?.trim();

  if (!name || name.length > 100 ||
      !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      course.length > 100 || !message || message.length > 2000) {
    return error("Enter a name, a valid email address, and a message up to 2,000 characters.", 400);
  }

  const { CLOUDFLARE_ACCOUNT_ID, EMAIL_API_TOKEN, ENQUIRY_FROM, ENQUIRY_TO } = env;
  const unavailable = "We couldn’t send your enquiry. Please go back and try again later.";
  if (!CLOUDFLARE_ACCOUNT_ID || !EMAIL_API_TOKEN || !ENQUIRY_FROM || !ENQUIRY_TO) {
    return error(unavailable, 503);
  }

  try {
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(CLOUDFLARE_ACCOUNT_ID)}/email/sending/send`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${EMAIL_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: ENQUIRY_TO,
        reply_to: email,
        subject: "New SivaLabs Academy enquiry",
        text: `Name: ${name}\nEmail: ${email}\nCourse or resource: ${course}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok || !(await response.json()).success) return error(unavailable, 502);
  } catch {
    return error(unavailable, 502);
  }

  return new Response(null, {
    status: 303,
    headers: { Location: "/thanks/", "Cache-Control": "no-store" },
  });
}
