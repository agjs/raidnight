import { Elysia } from "elysia";
import { leadAttendanceRoutes } from "./lead-attendance.routes";
import { leadCallRoutes } from "./lead-call.routes";
import { leadContinueRoutes } from "./lead-continue.routes";
import { leadLineupRoutes } from "./lead-lineup.routes";
import { leadPlayersRoutes } from "./lead-players.routes";
import { leadRaidsRoutes } from "./lead-raids.routes";
import { leadSettingsRoutes } from "./lead-settings.routes";

export const leadRoutes = new Elysia({ name: "leadRoutes" })
  .use(leadPlayersRoutes)
  .use(leadSettingsRoutes)
  .use(leadRaidsRoutes)
  .use(leadCallRoutes)
  .use(leadContinueRoutes)
  .use(leadLineupRoutes)
  .use(leadAttendanceRoutes);
