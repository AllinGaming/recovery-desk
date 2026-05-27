export class SimulatedSmsProvider {
  constructor() {
    this.name = "simulated";
  }

  async sendSms({ to, from, body }) {
    return {
      provider: this.name,
      providerMessageId: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      status: "sent",
      to,
      from,
      body
    };
  }
}

export class TwilioSmsProvider {
  constructor({
    accountSid = process.env.TWILIO_ACCOUNT_SID,
    authToken = process.env.TWILIO_AUTH_TOKEN
  } = {}) {
    this.name = "twilio";
    this.accountSid = accountSid;
    this.authToken = authToken;
  }

  async sendSms({ to, from, body }) {
    if (!this.accountSid || !this.authToken) {
      throw new Error("Twilio credentials are not configured.");
    }

    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
    const params = new URLSearchParams({ To: to, From: from, Body: body });
    const auth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || `Twilio send failed with ${response.status}`);
    }

    return {
      provider: this.name,
      providerMessageId: payload.sid,
      status: payload.status || "sent",
      to,
      from,
      body
    };
  }
}

export function createSmsProvider() {
  if (process.env.SMS_PROVIDER === "twilio") {
    return new TwilioSmsProvider();
  }

  return new SimulatedSmsProvider();
}
