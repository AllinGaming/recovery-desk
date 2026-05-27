import crypto from "node:crypto";

export function shouldValidateTwilioSignature() {
  return process.env.TWILIO_VALIDATE_SIGNATURE === "true";
}

export function getPublicUrl(request) {
  const proto = request.headers["x-forwarded-proto"] || "http";
  const host = request.headers["x-forwarded-host"] || request.headers.host || "localhost";
  return `${proto}://${host}${request.url}`;
}

export function validateTwilioSignature({ publicUrl, params, signature, authToken }) {
  if (!authToken || !signature) {
    return false;
  }

  const sortedKeys = Object.keys(params || {}).sort();
  const payload = sortedKeys.reduce((acc, key) => `${acc}${key}${params[key]}`, publicUrl);
  const expected = crypto
    .createHmac("sha1", authToken)
    .update(payload)
    .digest("base64");

  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);
  return expectedBuffer.length === actualBuffer.length && crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

export function validateTwilioRequest(request, params) {
  if (!shouldValidateTwilioSignature()) {
    return { ok: true, skipped: true };
  }

  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const signature = request.headers["x-twilio-signature"];
  const publicUrl = process.env.PUBLIC_BASE_URL
    ? `${process.env.PUBLIC_BASE_URL}${new URL(request.url, "http://localhost").pathname}`
    : getPublicUrl(request);

  if (!validateTwilioSignature({ publicUrl, params, signature, authToken })) {
    return { ok: false, reason: "invalid_twilio_signature" };
  }

  return { ok: true };
}
