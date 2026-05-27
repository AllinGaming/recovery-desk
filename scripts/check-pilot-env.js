const requiredForPilot = [
  "PUBLIC_BASE_URL",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "TWILIO_ACCOUNT_SID",
  "TWILIO_AUTH_TOKEN"
];

const checks = [];

for (const key of requiredForPilot) {
  checks.push({
    ok: Boolean(process.env[key]),
    label: `${key} is set`
  });
}

checks.push({
  ok: process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD !== "admin123",
  label: "ADMIN_PASSWORD is not the development default"
});

checks.push({
  ok: process.env.COOKIE_SECURE === "true",
  label: "COOKIE_SECURE=true for HTTPS deployments"
});

checks.push({
  ok: process.env.SMS_PROVIDER === "twilio",
  label: "SMS_PROVIDER=twilio"
});

checks.push({
  ok: process.env.TWILIO_VALIDATE_SIGNATURE === "true",
  label: "TWILIO_VALIDATE_SIGNATURE=true"
});

let failed = false;
for (const check of checks) {
  const prefix = check.ok ? "PASS" : "FAIL";
  console.log(`${prefix} ${check.label}`);
  if (!check.ok) {
    failed = true;
  }
}

if (failed) {
  console.error("\nPilot environment is not ready.");
  process.exit(1);
}

console.log("\nPilot environment looks ready.");
