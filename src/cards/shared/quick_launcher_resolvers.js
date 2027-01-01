/**
 * Pure domain resolver dispatcher for `custom:mj-quick-launcher-card` ("Right now" Bento & launcher tiles).
 * Delegates all 22 live tile kinds to focused domain modules while preserving existing barrel exports.
 */

export {
  isQuickLauncherEntityVisible,
  resolveRightNowSensorTileTitle,
  stripRedundantMetricSuffix,
} from "./ql_resolver_utils.js";

import { resolveHomeMediaQuickLauncherItem } from "./ql_home_media_resolvers.js";
import { resolveVehiclesCamerasQuickLauncherItem } from "./ql_vehicles_cameras_resolvers.js";
import { resolveWeatherScheduleQuickLauncherItem } from "./ql_weather_schedule_resolvers.js";
import { resolveSecuritySystemQuickLauncherItem } from "./ql_security_system_resolvers.js";

const DOMAIN_RESOLVERS = [
  resolveHomeMediaQuickLauncherItem,
  resolveVehiclesCamerasQuickLauncherItem,
  resolveWeatherScheduleQuickLauncherItem,
  resolveSecuritySystemQuickLauncherItem,
];

export function resolveQuickLauncherDynamicItem(host, rawItem, language, excludedSet, translate) {
  const hass = host?._hass;
  if (!hass?.states || !rawItem?.kind) {
    return null;
  }
  for (const resolver of DOMAIN_RESOLVERS) {
    const result = resolver(host, rawItem, language, excludedSet, translate);
    if (result !== undefined) {
      return result;
    }
  }
  return null;
}
