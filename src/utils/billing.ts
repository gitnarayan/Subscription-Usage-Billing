import { Pool } from "pg";
import { Plan, Subscription } from "../models/types";
import { pool } from "../db";

export async function getBillingSummary(userId: number) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Get active subscription and plan
  const subRes = await pool.query(
    `SELECT s.*, p.name as plan_name, p.monthly_quota, p.extra_charge_per_unit
     FROM subscriptions s
     JOIN plans p ON s.plan_id = p.id
     WHERE s.user_id = $1 AND s.is_active = TRUE`,
    [userId]
  );
  const subscription = subRes.rows[0];

  if (!subscription) return null;

  // Total usage for current month
  const usageRes = await pool.query(
    `SELECT COALESCE(SUM(used_units),0) AS total_usage
     FROM usage_records
     WHERE user_id = $1 AND created_at >= $2`,
    [userId, startOfMonth]
  );

  const totalUsage = Number(usageRes.rows[0].total_usage);
  const extraUnits = Math.max(0, totalUsage - subscription.monthly_quota);
  const extraCharges = parseFloat(
    (extraUnits * subscription.extra_charge_per_unit).toFixed(2)
  );

  return {
    totalUsage,
    planQuota: subscription.monthly_quota,
    extraUnits,
    extraCharges,
    plan: {
      id: subscription.plan_id,
      name: subscription.plan_name,
      monthlyQuota: subscription.monthly_quota,
      extraChargePerUnit: subscription.extra_charge_per_unit,
    },
  };
}
    