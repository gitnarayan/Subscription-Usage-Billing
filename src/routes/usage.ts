import { Router } from "express";
import { addUsage } from "../controllers/usageController";

const router = Router();

router.post("/usage", addUsage);

export default router;
