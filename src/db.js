import { promises as fs } from "node:fs";
import path from "node:path";

const DEFAULT_DATA_FILE = path.join(process.cwd(), "data", "dev-db.json");

export function createInitialState(now = new Date()) {
  const createdAt = now.toISOString();

  return {
    meta: {
      schemaVersion: 1,
      createdAt,
      updatedAt: createdAt
    },
    accounts: [
      {
        id: "acct_demo",
        name: "Demo HVAC Co.",
        status: "active",
        automationPaused: false,
        timezone: "America/New_York",
        averageJobValue: 650,
        createdAt,
        updatedAt: createdAt
      }
    ],
    locations: [
      {
        id: "loc_demo",
        accountId: "acct_demo",
        name: "Demo HVAC Co.",
        phone: "+15555550100",
        status: "active",
        timezone: "America/New_York",
        serviceAreaPostalCodes: ["10001", "10002", "10003", "11201"],
        servicesOffered: ["hvac_repair", "hvac_install", "maintenance"],
        escalationPhone: "+15555550199",
        quietHours: {
          enabled: false,
          start: "21:00",
          end: "07:00"
        },
        templates: {
          missedCallSms: "Thanks for calling {{business_name}}. Sorry we missed you. What can we help with today?"
        },
        createdAt,
        updatedAt: createdAt
      }
    ],
    contacts: [],
    leads: [],
    conversations: [],
    messages: [],
    calls: [],
    bookings: [],
    recoveryEvents: [],
    auditEvents: [],
    providerEvents: [],
    agentRuns: [],
    jobs: []
  };
}

export class JsonStore {
  constructor(filePath = process.env.DATA_FILE || DEFAULT_DATA_FILE) {
    this.filePath = filePath;
    this.pending = Promise.resolve();
  }

  async read() {
    try {
      const raw = await fs.readFile(this.filePath, "utf8");
      return JSON.parse(raw);
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }

      const state = createInitialState();
      await this.write(state);
      return state;
    }
  }

  async write(state) {
    state.meta.updatedAt = new Date().toISOString();
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  }

  async update(mutator) {
    const run = async () => {
      const state = await this.read();
      const result = await mutator(state);
      await this.write(state);
      return result;
    };

    this.pending = this.pending.then(run, run);
    return this.pending;
  }

  async reset(now = new Date()) {
    const state = createInitialState(now);
    await this.write(state);
    return state;
  }
}
