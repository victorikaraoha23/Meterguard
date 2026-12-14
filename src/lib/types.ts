export type MeterType = "electricity" | "water" | "gas" | "internet";

export interface Meter {
  id: string;
  organizationId: string;
  name: string;
  type: MeterType;
  stripeMeterId: string | null;
  stripeCustomerId: string | null;
  eventName: string | null;
  aggregationFormula: string | null;
  isSupported: boolean;
  status: string;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reading {
  id: string;
  meterId: string;
  organizationId: string;
  value: number;
  unit: string;
  recordedAt: Date;
  createdAt: Date;
}

export interface AlertRule {
  id: string;
  organizationId: string;
  name: string;
  type: string;
  threshold: string;
  channel: "email" | "slack";
  enabled: boolean;
  cooldownMinutes: number;
  lastTriggeredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AlertNotification {
  id: string;
  alertRuleId: string;
  organizationId: string;
  status: string;
  message: string;
  sentAt: Date;
  createdAt: Date;
}

export interface Db {
  meters: {
    list: (_orgId: string) => Promise<Meter[]>;
    get: (_id: string) => Promise<Meter | null>;
    create: (_data: Omit<Meter, "id" | "createdAt" | "updatedAt">) => Promise<Meter>;
    update: (_id: string, _data: Partial<Meter>) => Promise<Meter | null>;
    delete: (_id: string) => Promise<boolean>;
  };
  readings: {
    list: (_meterId: string) => Promise<Reading[]>;
    create: (_data: Omit<Reading, "id" | "createdAt">) => Promise<Reading>;
  };
  alerts: {
    listRules: (_orgId: string) => Promise<AlertRule[]>;
    createRule: (_data: Omit<AlertRule, "id" | "createdAt" | "updatedAt">) => Promise<AlertRule>;
  };
}
