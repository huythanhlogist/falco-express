import type { ReadTool } from "@/lib/mcp/types";
import { checkSite } from "./site";
import { checkDb } from "./db";
import { checkTrackingCron } from "./trackingCron";
import { checkLastMileCron } from "./lastMileCron";
import { checkAttentionOrders } from "./attention";
import { checkOrderPipeline } from "./pipeline";
import { checkNotifications } from "./notifications";
import { checkKangoBills } from "./kangoBills";
import { checkAiIntake } from "./aiIntake";

export const readTools: ReadTool[] = [
  checkSite,
  checkDb,
  checkTrackingCron,
  checkLastMileCron,
  checkAttentionOrders,
  checkOrderPipeline,
  checkNotifications,
  checkKangoBills,
  checkAiIntake,
];
