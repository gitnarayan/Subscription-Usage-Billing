import { Router } from "express";
import { getCurrentUsage, getBillingSummaryController } from "../controllers/userController";

const router = Router();

router.get("/:id/current-usage", getCurrentUsage);
router.get("/:id/billing-summary", getBillingSummaryController);

export default router;
