import { Request, Response } from "express";
import { pool } from "../db";

export const addUsage = async (req: Request, res: Response) => {
  try {
    const { userId, action, usedUnits } = req.body;

    const result = await pool.query(
      `INSERT INTO usage_records (user_id, action, used_units)
       VALUES ($1, $2, $3) RETURNING *`,
      [userId, action, usedUnits]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to add usage" });
  }
};
