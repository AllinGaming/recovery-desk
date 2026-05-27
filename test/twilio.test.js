import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { validateTwilioSignature } from "../src/twilio.js";

function sign(publicUrl, params, token) {
  const payload = Object.keys(params).sort().reduce((acc, key) => `${acc}${key}${params[key]}`, publicUrl);
  return crypto.createHmac("sha1", token).update(payload).digest("base64");
}

test("Twilio signature validation accepts matching request signature", () => {
  const publicUrl = "https://example.com/api/twilio/sms";
  const params = {
    Body: "STOP",
    From: "+15555551212",
    To: "+15555550100"
  };
  const authToken = "test_token";
  const signature = sign(publicUrl, params, authToken);

  assert.equal(validateTwilioSignature({ publicUrl, params, signature, authToken }), true);
});

test("Twilio signature validation rejects mismatched signature", () => {
  const publicUrl = "https://example.com/api/twilio/sms";
  const params = {
    Body: "STOP",
    From: "+15555551212",
    To: "+15555550100"
  };

  assert.equal(validateTwilioSignature({
    publicUrl,
    params,
    signature: "bad",
    authToken: "test_token"
  }), false);
});
