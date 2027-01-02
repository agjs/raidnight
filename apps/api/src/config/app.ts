import { env } from "./env";
import { swaggerConfig } from "./swagger";
import { Elysia } from "elysia";
import { addonRoutes } from "../api/addon/addon.routes";
import { adminRoutes } from "../api/admin/admin.routes";
import { sessionRoutes } from "../api/auth/auth.routes";
import { battlenetRoutes } from "../api/battlenet/battlenet.routes";
import { calendarRoutes } from "../api/calendar/calendar.routes";
import { communityRoutes } from "../api/communities/communities.routes";
import { healthRoutes } from "../api/health/health.routes";
import { holdRoutes } from "../api/holds/holds.routes";
import { leadRoutes } from "../api/lead/lead.routes";
import { lineupRoutes } from "../api/lineup/lineup.routes";
import { meRoutes } from "../api/profile/profile.routes";
import { raidRoutes } from "../api/raids/raids.routes";
import { assignRoutes } from "../api/assign/assign.routes";
import { teamsRoutes } from "../api/teams/teams.routes";
import { gearBarRoutes } from "../api/gear-bar/gear-bar.routes";
import { removalRoutes } from "../api/removals/removals.routes";
import { saleRoutes } from "../api/sales/sales.routes";
import { wclRoutes } from "../api/wcl/wcl.routes";
import { webRoutes } from "../api/web/web.routes";
import { errorPlugin } from "./error-handlers/error-plugin";
import { rateLimitPlugin } from "../middleware/rate-limit";

export const app = new Elysia({ name: "app" })
  .use(errorPlugin)
  .use(rateLimitPlugin)
  .use(env.isProduction ? [] : [swaggerConfig])
  .use(healthRoutes())
  .use(sessionRoutes)
  .use(battlenetRoutes)
  .use(meRoutes)
  .use(calendarRoutes)
  .use(raidRoutes)
  .use(holdRoutes)
  .use(saleRoutes)
  .use(communityRoutes)
  .use(leadRoutes)
  .use(adminRoutes)
  .use(lineupRoutes)
  .use(removalRoutes)
  .use(gearBarRoutes)
  .use(assignRoutes)
  .use(teamsRoutes)
  .use(wclRoutes)
  .use(addonRoutes)
  .use(webRoutes);

export type App = typeof app;
