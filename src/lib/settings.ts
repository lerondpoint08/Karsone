import { db } from "./db";
import type { FeeSettings } from "./money";

export const DEFAULT_SETTINGS = {
  commission_bps: "660",
  payment_fee_bps: "0",
  payment_fee_fixed_cents: "0",
  min_contribution_cents: "500",
  max_contribution_cents: "500000",
} as const;
export type SettingKey = keyof typeof DEFAULT_SETTINGS;

export async function getSetting(key: SettingKey): Promise<string> {
  const row = await db.setting.findUnique({ where: { key } });
  return row?.value ?? DEFAULT_SETTINGS[key];
}

export async function getIntSetting(key: SettingKey): Promise<number> {
  const v = parseInt(await getSetting(key), 10);
  return Number.isFinite(v) ? v : parseInt(DEFAULT_SETTINGS[key], 10);
}

export async function setSetting(key: SettingKey, value: string) {
  await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

export async function getFeeSettings(commissionBps?: number): Promise<FeeSettings> {
  return {
    commissionBps: commissionBps ?? (await getIntSetting("commission_bps")),
    paymentFeeBps: await getIntSetting("payment_fee_bps"),
    paymentFeeFixedCents: await getIntSetting("payment_fee_fixed_cents"),
  };
}
