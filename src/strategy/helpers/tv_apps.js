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

function normalizePictureUrl(attributes) {
  const candidate = String(
    attributes?.entity_picture_local || attributes?.entity_picture || ""
  ).trim();
  if (!candidate || candidate.toLowerCase() === "none") {
    return "";
  }
  return candidate;
}

function findSiblingAndroidTvInfo(hass, mediaEntityId) {
  if (!hass?.states || !hass?.entities) {
    return { activity: "", pictureUrl: "" };
  }
  const mediaEntry = hass.entities[mediaEntityId];
  const targetDeviceId = mediaEntry?.device_id || null;
  const targetAreaId =
    mediaEntry?.area_id ||
    (targetDeviceId ? hass.devices?.[targetDeviceId]?.area_id : null) ||
    null;

  let activity = "";
  let pictureUrl = "";
  let fallbackAreaActivity = "";
  let fallbackAreaPicture = "";

  for (const [candidateId, candidateState] of Object.entries(hass.states)) {
    if (!candidateState || candidateId === mediaEntityId) {
      continue;
    }
    const isRemote = candidateId.startsWith("remote.");
    const isMediaPlayer = candidateId.startsWith("media_player.");
    if (!isRemote && !isMediaPlayer) {
      continue;
    }
    const candidateEntry = hass.entities[candidateId];
    const isAndroidTvRemote = candidateEntry?.platform === "androidtv_remote";
    const isSameDevice = Boolean(targetDeviceId && candidateEntry?.device_id === targetDeviceId);
    const candidateAreaId =
      candidateEntry?.area_id ||
      (candidateEntry?.device_id ? hass.devices?.[candidateEntry.device_id]?.area_id : null) ||
      null;
    const isSameAreaAndroidTv = Boolean(
      targetAreaId && candidateAreaId === targetAreaId && isAndroidTvRemote
    );

    if (!isSameDevice && !isSameAreaAndroidTv) {
      continue;
    }
    const stateVal = String(candidateState.state || "").toLowerCase();
    if (["off", "standby", "unavailable", "unknown"].includes(stateVal)) {
      continue;
    }

    const candidateAttrs = candidateState.attributes || {};
    const candidateActivity = isRemote
      ? String(candidateAttrs.current_activity || "").trim()
      : String(candidateAttrs.app_name || candidateAttrs.source || "").trim();
    const candidatePicture = normalizePictureUrl(candidateAttrs);

    if (isSameDevice) {
      if (!activity && candidateActivity) {
        activity = candidateActivity;
      }
      if (!pictureUrl && candidatePicture) {
        pictureUrl = candidatePicture;
      }
    } else if (isSameAreaAndroidTv) {
      if (!fallbackAreaActivity && candidateActivity) {
        fallbackAreaActivity = candidateActivity;
      }
      if (!fallbackAreaPicture && candidatePicture) {
        fallbackAreaPicture = candidatePicture;
      }
    }
  }

  return {
    activity: activity || fallbackAreaActivity,
    pictureUrl: pictureUrl || fallbackAreaPicture,
  };
}

/**
 * Resolves a human-friendly app/activity label, entity picture URL (preferring the entity's own
 * entity_picture and falling back to a sibling androidtv_remote entity), and fallback MDI icon.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Media player entity ID.
 * @param {string} rawText - Candidate title, app_name, or source text.
 * @returns {{ name: string, icon: string|null, pictureUrl: string, isPackageMapped: boolean }}
 */
const SIBLING_TV_INFO_CACHE = new WeakMap();

function getCachedSiblingAndroidTvInfo(hass, entityId) {
  if (!hass || !entityId) {
    return { activity: "", pictureUrl: "" };
  }
  let perEntityMap = SIBLING_TV_INFO_CACHE.get(hass);
  if (!perEntityMap) {
    perEntityMap = new Map();
    SIBLING_TV_INFO_CACHE.set(hass, perEntityMap);
  }
  if (perEntityMap.has(entityId)) {
    return perEntityMap.get(entityId);
  }
  const resolved = findSiblingAndroidTvInfo(hass, entityId);
  perEntityMap.set(entityId, resolved);
  return resolved;
}

export function resolveTvAppPresentation(hass, entityId, rawText) {
  const attributes = hass?.states?.[entityId]?.attributes || {};
  const trimmed = String(rawText || "").trim();
  const appId = String(attributes.app_id || "").trim();
  const lowerTrimmed = trimmed.toLowerCase();
  const lowerAppId = appId.toLowerCase();

  const ownPictureUrl = normalizePictureUrl(attributes);
  const getSiblingInfo = () => getCachedSiblingAndroidTvInfo(hass, entityId);
  const resolvePictureUrl = () => ownPictureUrl || getSiblingInfo().pictureUrl;

  // 1. If sibling androidtv_remote already has a user-configured friendly name for a raw package ID, prefer it.
  if (isAndroidPackageId(trimmed)) {
    const siblingInfo = getSiblingInfo();
    const remoteActivity = siblingInfo.activity;
    if (remoteActivity && !isAndroidPackageId(remoteActivity)) {
      const knownForPkg = KNOWN_TV_APPS[lowerTrimmed] || KNOWN_TV_APPS[lowerAppId] || null;
      return {
        name: remoteActivity,
        icon: knownForPkg?.icon || "mdi:television-play",
        pictureUrl: ownPictureUrl || siblingInfo.pictureUrl,
        isPackageMapped: true,
      };
    }
  }

  // 2. Direct exact catalog lookup on rawText or app_id.
  if (lowerTrimmed && KNOWN_TV_APPS[lowerTrimmed]) {
    return {
      name: KNOWN_TV_APPS[lowerTrimmed].name,
      icon: KNOWN_TV_APPS[lowerTrimmed].icon,
      pictureUrl: resolvePictureUrl(),
      isPackageMapped: true,
    };
  }
  if (lowerAppId && KNOWN_TV_APPS[lowerAppId]) {
    const knownApp = KNOWN_TV_APPS[lowerAppId];
    if (!trimmed || isAndroidPackageId(trimmed)) {
      return {
        name: knownApp.name,
        icon: knownApp.icon,
        pictureUrl: resolvePictureUrl(),
        isPackageMapped: true,
      };
    }
    const normalizedTrimmed = trimmed.toLowerCase().replace(/[^a-z0-9æøå]+/g, "");
    const normalizedKnownName = String(knownApp.name || "")
      .toLowerCase()
      .replace(/[^a-z0-9æøå]+/g, "");
    const matchesActiveApp =
      normalizedTrimmed === normalizedKnownName ||
      lowerTrimmed === lowerAppId;
    return {
      name: trimmed,
      icon: matchesActiveApp ? knownApp.icon : null,
      pictureUrl: matchesActiveApp ? resolvePictureUrl() : "",
      isPackageMapped: false,
    };
  }

  // 3. Fallback humanization for unknown raw Android package IDs.
  if (isAndroidPackageId(trimmed)) {
    const siblingInfo = getSiblingInfo();
    const remoteActivity = siblingInfo.activity;
    if (remoteActivity) {
      const lowerRemote = remoteActivity.toLowerCase();
      if (KNOWN_TV_APPS[lowerRemote]) {
        return {
          name: KNOWN_TV_APPS[lowerRemote].name,
          icon: KNOWN_TV_APPS[lowerRemote].icon,
          pictureUrl: ownPictureUrl || siblingInfo.pictureUrl,
          isPackageMapped: true,
        };
      }
    }
    return {
      name: humanizeAndroidPackageId(trimmed),
      icon: "mdi:apps",
      pictureUrl: ownPictureUrl || siblingInfo.pictureUrl,
      isPackageMapped: true,
    };
  }

  // 4. Even if rawText is already friendly (e.g. "TV 2 Play"), only reuse the sibling activity icon
  //    when rawText is empty or actually matches that active app (never leak current app's icon to unrelated sources).
  const siblingInfo = getSiblingInfo();
  const remoteKnown = siblingInfo.activity
    ? KNOWN_TV_APPS[siblingInfo.activity.toLowerCase()]
    : null;
  const normalizedTrimmed = trimmed.toLowerCase().replace(/[^a-z0-9æøå]+/g, "");
  const normalizedRemoteName = String(remoteKnown?.name || "")
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/g, "");
  const shouldUseRemoteIcon =
    Boolean(remoteKnown?.icon) &&
    (!normalizedTrimmed ||
      (normalizedRemoteName && normalizedTrimmed === normalizedRemoteName));

  return {
    name: trimmed,
    icon: shouldUseRemoteIcon ? remoteKnown.icon : null,
    pictureUrl: ownPictureUrl || siblingInfo.pictureUrl,
    isPackageMapped: false,
  };
}
