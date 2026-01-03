import { Request, Response } from "express";
import { pool } from "../db";
import { getBillingSummary } from "../utils/billing";

export const getCurrentUsage = async (req: Request, res: Response) => {
  const userId = Number(req.params.id);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  try {
    const subRes = await pool.query(
      `SELECT s.*, p.name as plan_name, p.monthly_quota
       FROM subscriptions s
       JOIN plans p ON s.plan_id = p.id
       WHERE s.user_id = $1 AND s.is_active = TRUE`,
      [userId]
    );

    const subscription = subRes.rows[0];
    if (!subscription) return res.status(404).json({ error: "Active subscription not found" });

    const usageRes = await pool.query(
      `SELECT COALESCE(SUM(used_units),0) AS total_usage
       FROM usage_records
       WHERE user_id = $1 AND created_at >= $2`,
      [userId, startOfMonth]
    );

    const totalUsage = Number(usageRes.rows[0].total_usage);
    const remainingUnits = subscription.monthly_quota - totalUsage;

    res.json({
      totalUsed: totalUsage,
      remainingUnits,
      plan: {
        id: subscription.plan_id,
        name: subscription.plan_name,
        monthlyQuota: subscription.monthly_quota,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch current usage" });
  }
};

export const getBillingSummaryController = async (req: Request, res: Response) => {
  const userId = Number(req.params.id);
  try {
    const summary = await getBillingSummary(userId);
    if (!summary) return res.status(404).json({ error: "No active subscription found" });
    res.json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch billing summary" });
  }
};
