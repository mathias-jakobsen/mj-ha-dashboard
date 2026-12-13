/**
 * Generic Android TV / Google TV / Smart TV app package mapper and humanizer.
 * Resolves raw package IDs (e.g. "com.sony.dtv.livingdecor", "com.netflix.ninja") into
 * clean display names and Material Design Icons, checking sibling Home Assistant remote.*
 * entities (such as androidtv_remote) before falling back to the built-in app catalog
 * and automatic package-name humanization.
 */

const PACKAGE_ID_PATTERN = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/i;

const GENERIC_PACKAGE_SEGMENTS = new Set([
  "com",
  "org",
  "net",
  "tv",
  "dk",
  "se",
  "no",
  "de",
  "uk",
  "eu",
  "io",
  "app",
  "apps",
  "android",
  "androidtv",
  "atv",
  "google",
  "googleplay",
  "livingroom",
  "leanback",
  "dtv",
  "osat",
  "ninja",
  "client",
  "mobile",
  "player",
  "release",
]);

const KNOWN_TV_APPS = {
  // Global streaming & entertainment
  "com.netflix.ninja": { name: "Netflix", icon: "mdi:netflix" },
  "com.netflix.mediaclient": { name: "Netflix", icon: "mdi:netflix" },
  "com.google.android.youtube.tv": { name: "YouTube", icon: "mdi:youtube" },
  "com.google.android.youtube.tvkids": { name: "YouTube Kids", icon: "mdi:youtube" },
  "com.google.android.youtube.tvmusic": { name: "YouTube Music", icon: "mdi:youtube" },
  "com.google.android.youtube": { name: "YouTube", icon: "mdi:youtube" },
  "com.disney.disneyplus": { name: "Disney+", icon: "mdi:television-play" },
  "com.amazon.amazonvideo.livingroom": { name: "Prime Video", icon: "mdi:television-play" },
  "com.amazon.avod.thirdpartyclient": { name: "Prime Video", icon: "mdi:television-play" },
  "com.wbd.stream": { name: "Max", icon: "mdi:television-play" },
  "com.hbo.hbonow": { name: "Max", icon: "mdi:television-play" },
  "com.apple.atve.androidtv.appletv": { name: "Apple TV", icon: "mdi:apple" },
  "com.apple.atve.sony.appletv": { name: "Apple TV", icon: "mdi:apple" },
  "com.spotify.tv.android": { name: "Spotify", icon: "mdi:spotify" },
  "com.plexapp.android": { name: "Plex", icon: "mdi:plex" },
  "org.jellyfin.androidtv": { name: "Jellyfin", icon: "mdi:television-play" },
  "org.xbmc.kodi": { name: "Kodi", icon: "mdi:kodi" },
  "tv.twitch.android.app": { name: "Twitch", icon: "mdi:twitch" },
  "com.skyshowtime.skyshowtime.google": { name: "SkyShowtime", icon: "mdi:television-play" },
  "com.discovery.dplus": { name: "Discovery+", icon: "mdi:television-play" },
  "tv.pluto.android": { name: "Pluto TV", icon: "mdi:television-play" },
  "com.valvesoftware.steamlink": { name: "Steam Link", icon: "mdi:steam" },
  "com.nvidia.geforcenow": { name: "GeForce NOW", icon: "mdi:gamepad-variant" },

  // Nordic & European TV apps
  "dk.dr.drtv": { name: "DRTV", icon: "mdi:television-classic" },
  "dk.dr.tv": { name: "DRTV", icon: "mdi:television-classic" },
  "dk.tv2.tv2play": { name: "TV 2 Play", icon: "mdi:television-play" },
  "dk.tv2.play": { name: "TV 2 Play", icon: "mdi:television-play" },
  "com.viaplay.android": { name: "Viaplay", icon: "mdi:television-play" },
  "dk.yousee.tv": { name: "YouSee TV", icon: "mdi:television-classic" },
  "dk.norlys.play": { name: "Norlys Play", icon: "mdi:television-play" },
  "com.allente.tv": { name: "Allente", icon: "mdi:television-classic" },
  "se.svt.android.svtplay": { name: "SVT Play", icon: "mdi:television-classic" },
  "no.nrk.tv": { name: "NRK TV", icon: "mdi:television-classic" },
  "com.dazn": { name: "DAZN", icon: "mdi:television-play" },

  // Android TV, Google TV & Sony Bravia system apps
  "com.sony.dtv.livingdecor": { name: "Living Decor", icon: "mdi:image-frame" },
  "com.sony.dtv.tvx": { name: "Live TV", icon: "mdi:television-classic" },
  "com.sony.dtv.osat.video": { name: "Media Player", icon: "mdi:play-box-outline" },
  "com.sony.dtv.braviasyncmenu": { name: "BRAVIA Sync", icon: "mdi:hdmi-port" },
  "com.sony.dtv.settings": { name: "Settings", icon: "mdi:cog" },
  "com.google.android.tv": { name: "Live TV", icon: "mdi:television-classic" },
  "com.google.android.tvlauncher": { name: "Home", icon: "mdi:home" },
  "com.google.android.apps.tv.launcherx": { name: "Google TV", icon: "mdi:home" },
  "com.google.android.backdrop": { name: "Ambient mode", icon: "mdi:image-frame" },
  "com.google.android.videos": { name: "Google TV", icon: "mdi:movie-open-outline" },
  "com.google.android.apps.mediashell": { name: "Chromecast", icon: "mdi:cast-connected" },
  "com.android.vending": { name: "Google Play", icon: "mdi:google-play" },
  "com.android.tv.settings": { name: "Settings", icon: "mdi:cog" },
};

export function isAndroidPackageId(rawText) {
  const trimmed = String(rawText || "").trim();
  return Boolean(trimmed) && PACKAGE_ID_PATTERN.test(trimmed);
}

export function humanizeAndroidPackageId(packageId) {
  const trimmed = String(packageId || "").trim();
  if (!trimmed) {
    return "";
  }
  const exactMatch = KNOWN_TV_APPS[trimmed.toLowerCase()];
  if (exactMatch) {
    return exactMatch.name;
  }

  const segments = trimmed.split(".").filter(Boolean);
  let chosenSegment = "";
  for (let index = segments.length - 1; index >= 0; index -= 1) {
    const candidate = segments[index];
    if (!GENERIC_PACKAGE_SEGMENTS.has(candidate.toLowerCase())) {
      chosenSegment = candidate;
      break;
    }
  }
  if (!chosenSegment) {
    chosenSegment = segments[segments.length - 1] || trimmed;
  }

  const spaced = chosenSegment
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim();
  if (!spaced) {
    return trimmed;
  }
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function findSiblingRemoteActivity(hass, mediaEntityId) {
  if (!hass?.states || !hass?.entities) {
    return null;
  }
  const mediaEntry = hass.entities[mediaEntityId];
  const targetDeviceId = mediaEntry?.device_id || null;
  const targetAreaId =
    mediaEntry?.area_id ||
    (targetDeviceId ? hass.devices?.[targetDeviceId]?.area_id : null) ||
    null;

  let sameAreaCandidate = null;
  for (const [candidateId, candidateState] of Object.entries(hass.states)) {
    if (!candidateId.startsWith("remote.") || !candidateState) {
      continue;
    }
    const candidateEntry = hass.entities[candidateId];
    const currentActivity = String(candidateState.attributes?.current_activity || "").trim();
    if (!currentActivity) {
      continue;
    }
    if (targetDeviceId && candidateEntry?.device_id === targetDeviceId) {
      return currentActivity;
    }
    const candidateAreaId =
      candidateEntry?.area_id ||
      (candidateEntry?.device_id ? hass.devices?.[candidateEntry.device_id]?.area_id : null) ||
      null;
    if (
      !sameAreaCandidate &&
      targetAreaId &&
      candidateAreaId === targetAreaId &&
      candidateEntry?.platform === "androidtv_remote"
    ) {
      sameAreaCandidate = currentActivity;
    }
  }
  return sameAreaCandidate;
}

/**
 * Resolves a human-friendly app/activity label and optional Material Design Icon for a TV/media player.
 * Handles raw Android package names in media_title, app_name, app_id, source, or sibling androidtv_remote.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Media player entity ID.
 * @param {string} rawText - Candidate title, app_name, or source text.
 * @returns {{ name: string, icon: string|null, isPackageMapped: boolean }}
 */
export function resolveTvAppPresentation(hass, entityId, rawText) {
  const attributes = hass?.states?.[entityId]?.attributes || {};
  const trimmed = String(rawText || "").trim();
  const appId = String(attributes.app_id || "").trim();
  const lowerTrimmed = trimmed.toLowerCase();
  const lowerAppId = appId.toLowerCase();

  // 1. Direct exact catalog lookup on rawText or app_id.
  if (lowerTrimmed && KNOWN_TV_APPS[lowerTrimmed]) {
    return {
      name: KNOWN_TV_APPS[lowerTrimmed].name,
      icon: KNOWN_TV_APPS[lowerTrimmed].icon,
      isPackageMapped: true,
    };
  }
  if (lowerAppId && KNOWN_TV_APPS[lowerAppId]) {
    if (!trimmed || isAndroidPackageId(trimmed)) {
      return {
        name: KNOWN_TV_APPS[lowerAppId].name,
        icon: KNOWN_TV_APPS[lowerAppId].icon,
        isPackageMapped: true,
      };
    }
    return {
      name: trimmed,
      icon: KNOWN_TV_APPS[lowerAppId].icon,
      isPackageMapped: false,
    };
  }

  // 2. If rawText is a raw Android package ID, check sibling androidtv_remote's current_activity
  //    (users may have configured custom friendly app names in HA's Android TV Remote integration).
  if (isAndroidPackageId(trimmed)) {
    const remoteActivity = findSiblingRemoteActivity(hass, entityId);
    if (remoteActivity) {
      const lowerRemote = remoteActivity.toLowerCase();
      if (KNOWN_TV_APPS[lowerRemote]) {
        return {
          name: KNOWN_TV_APPS[lowerRemote].name,
          icon: KNOWN_TV_APPS[lowerRemote].icon,
          isPackageMapped: true,
        };
      }
      if (!isAndroidPackageId(remoteActivity)) {
        return {
          name: remoteActivity,
          icon: "mdi:television-play",
          isPackageMapped: true,
        };
      }
    }
    return {
      name: humanizeAndroidPackageId(trimmed),
      icon: "mdi:apps",
      isPackageMapped: true,
    };
  }

  // 3. Even if rawText is already friendly (e.g. "TV 2 Play"), check sibling remote for a matching icon.
  const remoteActivity = findSiblingRemoteActivity(hass, entityId);
  const remoteKnown = remoteActivity ? KNOWN_TV_APPS[remoteActivity.toLowerCase()] : null;

  return {
    name: trimmed,
    icon: remoteKnown?.icon || null,
    isPackageMapped: false,
  };
}
