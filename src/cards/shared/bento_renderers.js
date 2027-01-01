/**
 * Shared pure 4-size (`1x1`, `2x1`, `1x2`, `2x2`) Bento card body renderers for both
 * Home ("Right now" in mj-quick-launcher-card) and More ("Explore" in mj-nav-tile-card).
 *
 * Keeps card components modular while ensuring 100% visual, color, and motion consistency
 * across every tile type and every size choice.
 */

import { renderNativeSliderHtml, renderSoundIndicatorHtml } from "./card_styles.js";
import {
  renderBentoInlineActionHtml,
  renderCalendarAgendaRowsHtml,
  renderEnergySparklineSvg,
  renderEntityTrendSparklineSvg,
  renderVehicleBatteryBarHtml,
} from "./bento_widgets.js";
import { escapeHtml, isRotatableFanIcon } from "./ui_helpers.js";

function renderChipsHtml(chips, maxChips = 4) {
  const safe = Array.isArray(chips) ? chips.filter(Boolean).slice(0, maxChips) : [];
  if (safe.length === 0) {
    return "";
  }
  return `
    <div class="bento-chip-row">
      ${safe
        .map((chip) => {
          const toneClass = chip.tone ? `tone-${escapeHtml(chip.tone)}` : "";
          const overflowClass = chip.isOverflow || String(chip.label || "").startsWith("+") ? "is-overflow" : "";
          const iconHtml = chip.icon ? `<ha-icon icon="${escapeHtml(chip.icon)}"></ha-icon>` : "";
          return `<span class="bento-mini-chip ${toneClass} ${overflowClass}">${iconHtml}<span>${escapeHtml(chip.label)}</span></span>`;
        })
        .join("")}
    </div>
  `;
}

function renderStatusRowsHtml(rows, maxRows = 3) {
  const safe = Array.isArray(rows) ? rows.filter(Boolean).slice(0, maxRows) : [];
  if (safe.length === 0) {
    return "";
  }
  const denseClass = safe.length >= 3 ? "is-dense" : "";
  return `
    <div class="bento-status-rows ${denseClass}">
      ${safe
        .map((row) => {
          const toneClass = row.tone ? `tone-${escapeHtml(row.tone)}` : "";
          const iconHtml = row.icon ? `<ha-icon icon="${escapeHtml(row.icon)}"></ha-icon>` : "";
          const countHtml =
            row.count !== undefined && row.count !== null && String(row.count) !== ""
              ? `<span class="bento-status-row-count">${escapeHtml(row.count)}</span>`
              : "";
          return `
            <div class="bento-status-row">
              <span class="bento-status-row-left ${toneClass}">${iconHtml}<span>${escapeHtml(row.label)}</span></span>
              ${countHtml}
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderStandardSingleRow({ icon, iconBg, iconFg, iconExtraClass = "", title, subtitle = "", rightHtml = "" }) {
  return `
    <span class="tile-icon-badge ${iconExtraClass}" style="background: ${iconBg}; color: ${iconFg};">
      <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
    </span>
    <span class="tile-text" style="flex:1 1 auto;">
      <span class="grid-title">${escapeHtml(title)}</span>
      ${subtitle ? `<span class="grid-subtitle">${escapeHtml(subtitle)}</span>` : ""}
    </span>
    ${rightHtml}
  `;
}

function renderCustomEntityProgressBarHtml(percentValue, colorFg) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(percentValue) || 0)));
  return `
    <div class="bento-battery-track">
      <div class="bento-battery-fill" style="width:${Math.max(4, clamped)}%; background:${colorFg};"></div>
    </div>
  `;
}

function renderCustomEntityInlineControlsHtml(item, widget, sizeToken, labels) {
  const cap = widget?.capabilities || null;
  const entityId = widget?.entityId || item?.entityId || "";
  const isCompact1x1 = sizeToken === "1x1";

  if (widget?.isMissing) {
    return "";
  }

  if (cap?.kind === "climate" && cap.supportsTargetTemp && !isCompact1x1) {
    return `
      <div class="bento-actions-row">
        ${renderBentoInlineActionHtml({
          icon: "mdi:minus",
          actionName: "custom_climate_step",
          actionTarget: `${entityId}||down`,
          ariaLabel: `${item.name}: -`,
          variant: "icon",
        })}
        ${renderBentoInlineActionHtml({
          icon: "mdi:plus",
          actionName: "custom_climate_step",
          actionTarget: `${entityId}||up`,
          ariaLabel: `${item.name}: +`,
          variant: "icon",
        })}
      </div>
    `;
  }

  if (cap?.kind === "cover" && !isCompact1x1) {
    return `
      <div class="bento-actions-row">
        ${
          cap.canOpen
            ? renderBentoInlineActionHtml({
                icon: "mdi:arrow-up",
                actionName: "custom_cover_cmd",
                actionTarget: `${entityId}||open_cover`,
                ariaLabel: labels.openAll || "Open",
                variant: "icon",
              })
            : ""
        }
        ${
          cap.canStop
            ? renderBentoInlineActionHtml({
                icon: "mdi:stop",
                actionName: "custom_cover_cmd",
                actionTarget: `${entityId}||stop_cover`,
                ariaLabel: labels.stop || "Stop",
                variant: "icon",
              })
            : ""
        }
        ${
          cap.canClose
            ? renderBentoInlineActionHtml({
                icon: "mdi:arrow-down",
                actionName: "custom_cover_cmd",
                actionTarget: `${entityId}||close_cover`,
                ariaLabel: labels.closeAll || "Close",
                variant: "icon",
              })
            : ""
        }
      </div>
    `;
  }

  if (cap?.kind === "lock") {
    return renderBentoInlineActionHtml({
      icon: cap.lockActionIcon || "mdi:lock-outline",
      label: cap.lockActionLabel || labels.lock || "Lock",
      actionName: "custom_lock_cmd",
      actionTarget: `${entityId}||${cap.lockActionName || "lock"}`,
      ariaLabel: `${cap.lockActionLabel || "Lock"}: ${item.name}`,
      variant: "pill",
    });
  }

  if (cap?.kind === "number" && (sizeToken === "2x1" || sizeToken === "1x2")) {
    return `
      <div class="bento-actions-row">
        ${renderBentoInlineActionHtml({
          icon: "mdi:minus",
          actionName: "custom_number_step",
          actionTarget: `${entityId}||down`,
          ariaLabel: `${item.name}: -`,
          variant: "icon",
        })}
        ${renderBentoInlineActionHtml({
          icon: "mdi:plus",
          actionName: "custom_number_step",
          actionTarget: `${entityId}||up`,
          ariaLabel: `${item.name}: +`,
          variant: "icon",
        })}
      </div>
    `;
  }

  if (cap?.kind === "media_player" && cap.canPlayPause) {
    return renderBentoInlineActionHtml({
      icon: cap.isPlaying ? "mdi:pause" : "mdi:play",
      actionName: "custom_media_toggle",
      actionTarget: entityId,
      ariaLabel: cap.isPlaying ? labels.pause || "Pause" : labels.play || "Play",
      variant: "icon",
      isPrimary: cap.isPlaying,
    });
  }

  if (widget.actionKind === "toggle" || widget.actionKind === "run") {
    return renderBentoInlineActionHtml({
      icon: widget.actionIcon || (widget.actionKind === "run" ? "mdi:play" : "mdi:power"),
      label: widget.actionLabel || "",
      actionName: "custom_entity_action",
      actionTarget: entityId,
      ariaLabel: `${widget.actionLabel || item.name}: ${item.name}`,
      variant: "pill",
    });
  }

  return "";
}

function joinDistinctSubtitleParts(parts, separator = " · ") {
  const seen = new Set();
  const uniqueParts = [];
  for (const rawPart of parts) {
    const clean = String(rawPart || "").trim();
    if (!clean) {
      continue;
    }
    const normalized = clean.toLowerCase();
    if (seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    uniqueParts.push(clean);
  }
  return uniqueParts.join(separator);
}

function renderCustomEntityBentoTileHtml({
  item,
  widget,
  sizeToken,
  isWide,
  isTall,
  iconBg,
  iconFg,
  iconMotionClass,
  chevronHtml,
  labels,
}) {
  const cap = widget?.capabilities || null;
  const entityId = widget?.entityId || item?.entityId || "";
  const trendSeries = widget?.trendSeries || null;
  const hasTrendSparkline = Boolean(
    cap?.kind === "sensor_trend" && Array.isArray(trendSeries?.points) && trendSeries.points.length >= 2
  );
  const inlineControlHtml = renderCustomEntityInlineControlsHtml(item, widget, sizeToken, labels);

  // 1x1 & 2x1 compact rows
  if (!isTall) {
    const isMediaArt = cap?.kind === "media_player" && cap.pictureUrl;
    const leadingIconHtml = isMediaArt
      ? `<span class="bento-media-art compact"><img src="${escapeHtml(cap.pictureUrl)}" alt="" loading="lazy" /></span>`
      : `<span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};"><ha-icon icon="${escapeHtml(item.icon)}"></ha-icon></span>`;

    let rightSlotHtml = inlineControlHtml;
    if (!rightSlotHtml && sizeToken === "2x1" && hasTrendSparkline) {
      rightSlotHtml = `<div class="bento-2x1-spark">${renderEntityTrendSparklineSvg(trendSeries, {
        color: iconFg,
        ariaLabel: item.name,
      })}</div>`;
    } else if (!rightSlotHtml && cap?.kind === "binary_alert" && cap.isTriggered) {
      rightSlotHtml = `<span class="bento-mini-chip tone-amber"><span class="bento-live-dot is-orange"></span><span>${escapeHtml(widget.stateText || "")}</span></span>`;
    } else if (!rightSlotHtml && widget.stateText) {
      rightSlotHtml = `<span class="bento-pill-tag"><span>${escapeHtml(widget.stateText)}</span></span>`;
    }

    const rowTitle =
      cap?.kind === "media_player" && cap.mediaTitle && sizeToken === "2x1"
        ? cap.mediaTitle
        : item.name;
    const rowSub =
      cap?.kind === "media_player" && cap.mediaTitle && sizeToken === "2x1"
        ? joinDistinctSubtitleParts([cap.mediaArtist, item.name])
        : inlineControlHtml || (sizeToken === "2x1" && hasTrendSparkline)
          ? item.subtitle
          : widget.areaName || "";

    const hairlineBrightnessHtml =
      cap?.kind === "light_dimmable" && cap.isOn && cap.sliderValue > 0
        ? `<div class="bento-brightness-track"><div class="bento-brightness-fill" style="width:${Math.max(8, Math.min(100, cap.sliderValue))}%; background:${iconFg};"></div></div>`
        : "";

    return `
      <div class="bento-2x1-row">
        ${leadingIconHtml}
        <span class="tile-text" style="flex:1 1 auto;">
          <span class="grid-title">${escapeHtml(rowTitle)}</span>
          ${rowSub ? `<span class="grid-subtitle">${escapeHtml(rowSub)}</span>` : ""}
        </span>
        ${rightSlotHtml}
        ${chevronHtml}
      </div>
      ${hairlineBrightnessHtml}
    `;
  }

  // Tall 1x2 & 2x2 layouts with auto-detected graphs, sliders, and interactive domain widgets
  const isMediaArt = cap?.kind === "media_player" && cap.pictureUrl;
  const leadingIconHtml = isMediaArt
    ? `<span class="bento-media-art compact"><img src="${escapeHtml(cap.pictureUrl)}" alt="" loading="lazy" /></span>`
    : `<span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};"><ha-icon icon="${escapeHtml(item.icon)}"></ha-icon></span>`;

  let richBottomHtml = "";
  const hasSliderCapability =
    isWide &&
    cap &&
    ["light_dimmable", "fan_speed", "humidifier", "number"].includes(cap.kind) &&
    Number.isFinite(cap.sliderMin) &&
    Number.isFinite(cap.sliderMax) &&
    cap.sliderMax > cap.sliderMin;

  if (hasSliderCapability) {
    const unitSuffix = cap.sliderUnit || "";
    const formattedSliderVal =
      unitSuffix === "%" || unitSuffix.startsWith("°")
        ? `${cap.sliderValue}${unitSuffix}`
        : unitSuffix
          ? `${cap.sliderValue} ${unitSuffix}`
          : String(cap.sliderValue);
    richBottomHtml = `
      <div class="bento-custom-slider-row">
        ${renderNativeSliderHtml({
          value: cap.sliderValue,
          min: cap.sliderMin,
          max: cap.sliderMax,
          isCompact: true,
          ariaLabel: item.name,
          dataAttrs: `data-bento-custom-slider="${escapeHtml(entityId)}" data-slider-min="${cap.sliderMin}" data-slider-max="${cap.sliderMax}" data-slider-step="${cap.sliderStep || 1}" data-slider-service="${escapeHtml(cap.sliderService)}" data-slider-attr="${escapeHtml(cap.sliderAttr)}" data-slider-unit="${escapeHtml(unitSuffix)}"`,
        })}
        <span class="bento-custom-slider-val" data-bento-custom-slider-val="${escapeHtml(entityId)}">${escapeHtml(formattedSliderVal)}</span>
      </div>
    `;
  } else if (hasTrendSparkline) {
    richBottomHtml = renderEntityTrendSparklineSvg(trendSeries, {
      color: iconFg,
      showAxis: isWide,
      ariaLabel: item.name,
    });
  } else if (
    (cap?.kind === "sensor_progress" ||
      (cap?.kind === "sensor_trend" && cap.progressPercent !== null)) &&
    cap.progressPercent !== null
  ) {
    richBottomHtml = renderCustomEntityProgressBarHtml(cap.progressPercent, iconFg);
  } else if (cap?.kind === "cover" && cap.position !== null) {
    richBottomHtml = renderCustomEntityProgressBarHtml(cap.position, iconFg);
  } else if (cap?.kind === "select" && isWide && Array.isArray(cap.options) && cap.options.length > 0) {
    const visibleOptions = cap.options.slice(0, 4);
    richBottomHtml = `
      <div class="bento-option-chips">
        ${visibleOptions
          .map((optionText) => {
            const isSelected = optionText === cap.currentOption;
            return `<span
              class="bento-option-chip ${isSelected ? "is-selected" : ""}"
              role="button"
              tabindex="0"
              data-bento-action="custom_select_option"
              data-bento-target="${escapeHtml(`${entityId}||${optionText}`)}"
              aria-pressed="${isSelected ? "true" : "false"}"
            ><ha-ripple></ha-ripple>${escapeHtml(optionText)}</span>`;
          })
          .join("")}
      </div>
    `;
  } else if (cap?.kind === "light_dimmable" && cap.isOn && cap.sliderValue > 0) {
    richBottomHtml = `<div class="bento-brightness-track"><div class="bento-brightness-fill" style="width:${Math.max(8, Math.min(100, cap.sliderValue))}%; background:${iconFg};"></div></div>`;
  }

  const detailChips = [];
  if (!richBottomHtml && widget.areaName) {
    detailChips.push({ icon: "mdi:home-outline", label: widget.areaName });
  }
  if (widget.isMissing) {
    detailChips.push({ icon: "mdi:alert-circle-outline", label: widget.stateText, tone: "orange" });
  }

  const kpiMain =
    cap?.kind === "media_player" && cap.mediaTitle
      ? cap.mediaTitle
      : widget.stateText || item.subtitle || item.name;
  const subLine =
    cap?.kind === "media_player" && cap.mediaTitle
      ? joinDistinctSubtitleParts([cap.mediaArtist, widget.areaName || item.name])
      : isWide && widget.areaName
        ? widget.areaName
        : !isWide
          ? item.name
          : widget.domainLabel || item.name;

  return `
    <div class="bento-top-row">
      <div class="bento-top-left">
        ${leadingIconHtml}
        ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
      </div>
      <div class="bento-actions-row">
        ${cap?.kind === "binary_alert" && cap.isTriggered ? `<span class="bento-live-dot is-orange"></span>` : ""}
        ${inlineControlHtml}
        ${chevronHtml}
      </div>
    </div>
    <div class="bento-bottom-stack">
      <div class="bento-metric-block">
        <span class="bento-kpi">${escapeHtml(kpiMain)}</span>
        <span class="bento-sub">${escapeHtml(subLine)}</span>
      </div>
      ${richBottomHtml || (isWide && detailChips.length > 0 ? renderChipsHtml(detailChips, 3) : "")}
    </div>
  `;
}

/**
 * Renders the inner HTML of a Bento tile (Right now or Explore) across all 4 sizes:
 * `1x1`, `2x1`, `1x2`, and `2x2`.
 *
 * @param {Object} params - Rendering inputs.
 * @param {Object} params.item - Normalized tile item ({ name, subtitle, icon, bentoSize, bentoWidget, ... }).
 * @param {Object} params.accent - Accent color tokens ({ iconBg, fg }).
 * @param {Object} params.labels - Localized UI labels needed by inline controls.
 * @param {boolean} [params.showChevron=false] - Whether to show trailing navigation chevron (Explore mode).
 * @param {string} [params.lightsOffActionName="lights_all_off"] - Inline action name for Lights All off.
 * @param {string} [params.lightsOffTarget=""] - Inline action target payload for Lights All off.
 * @returns {string} Inner tile HTML markup.
 */
export function renderBentoTileInnerHtml({
  item,
  accent,
  labels = {},
  showChevron = false,
  lightsOffActionName = "lights_all_off",
  lightsOffTarget = "",
}) {
  const widget = item.bentoWidget || null;
  const sizeToken = item.bentoSize || "1x1";
  const isWide = sizeToken === "2x1" || sizeToken === "2x2";
  const isTall = sizeToken === "1x2" || sizeToken === "2x2";
  const iconBg = accent?.iconBg || "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)";
  const iconFg = accent?.fg || "var(--primary-color, #03a9f4)";
  const chevronHtml = showChevron ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>` : "";

  const isFlameAnimated =
    (widget?.type === "heating" && widget.isHeating !== false) ||
    (widget?.type === "explore_climate" && widget.heatingCount > 0) ||
    (widget?.type === "custom_entity" &&
      widget.capabilities?.kind === "climate" &&
      widget.capabilities.isHeating === true);
  const isFanAnimated =
    (widget?.type === "active_appliances" &&
      widget.isFan === true &&
      widget.canSpinIcon !== false &&
      isRotatableFanIcon(item.icon)) ||
    (widget?.type === "custom_entity" &&
      widget.isActive === true &&
      isRotatableFanIcon(item.icon));
  const isNonSpinningFanAnimated =
    widget?.type === "active_appliances" && widget.isFan === true && !isFanAnimated;
  const isApplianceGlide = widget?.type === "active_appliances" && widget.isFan === false;
  const isRainAnimated = widget?.type === "rain_now" && widget.isRainingNow === true;
  const isPulseAnimated =
    isNonSpinningFanAnimated ||
    (widget?.type === "rain_now" && !widget.isRainingNow && widget.isRainSoon === true) ||
    (widget?.type === "vehicle_active" && widget.isCharging === true) ||
    widget?.type === "vehicle_preheat";
  const isGlowAnimated =
    (widget?.type === "active_lights" && Number(widget.activeCount || 0) > 0) ||
    (widget?.type === "energy_price" && widget.isCheapNow === true);
  const iconMotionClass = isFlameAnimated
    ? "bento-icon-flame"
    : isFanAnimated
      ? "bento-icon-fan"
      : isApplianceGlide
        ? "bento-icon-glide"
        : isRainAnimated
          ? "bento-icon-rain"
          : isPulseAnimated
            ? "bento-icon-pulse"
            : isGlowAnimated
              ? "bento-icon-glow"
              : "";

  // 1. Compact 1x1 layout (uniform crisp 1-row tile for every kind).
  if (sizeToken === "1x1") {
    if (widget?.type === "rain_now") {
      const dotHtml = widget.isRainingNow
        ? `<span class="bento-live-dot is-blue"></span>`
        : "";
      const badgeHtml = widget.intensityBadge
        ? `<span class="bento-mini-chip tone-blue">${dotHtml}<span>${escapeHtml(widget.intensityBadge)}</span></span>`
        : dotHtml;
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${badgeHtml}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "alerts" || widget?.type === "weather_alerts" || widget?.type === "system_attention") {
      const tone = widget.badgeTone || (widget.type === "alerts" ? "red" : "orange");
      const dotToneClass = tone === "red" ? "is-red" : "is-orange";
      const badgeHtml = widget.badgeText
        ? `<span class="bento-mini-chip tone-${escapeHtml(tone)}"><span class="bento-live-dot ${dotToneClass}"></span><span>${escapeHtml(widget.badgeText)}</span></span>`
        : `<span class="bento-live-dot ${dotToneClass}"></span>`;
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${badgeHtml}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "custom_entity") {
      return renderCustomEntityBentoTileHtml({
        item,
        widget,
        sizeToken,
        isWide,
        isTall,
        iconBg,
        iconFg,
        iconMotionClass,
        chevronHtml,
        labels,
      });
    }

    return renderStandardSingleRow({
      icon: item.icon,
      iconBg,
      iconFg,
      iconExtraClass: iconMotionClass,
      title: item.name,
      subtitle: item.subtitle,
      rightHtml: chevronHtml,
    });
  }

  // 2. Wide 2x1 single-row layouts (enriched inline controls / mini-sparkline / badges).
  if (sizeToken === "2x1") {
    if (widget?.type === "active_lights" && widget.canTurnOff) {
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(showChevron ? item.name : item.subtitle)}</span>
            <span class="grid-subtitle">${escapeHtml(
              showChevron
                ? [item.subtitle, widget.roomsPreview].filter(Boolean).join(" · ")
                : widget.roomsPreview || item.name
            )}</span>
          </span>
          ${renderBentoInlineActionHtml({
            icon: "mdi:lightbulb-off-outline",
            label: labels.allOff || "All off",
            actionName: lightsOffActionName,
            actionTarget: lightsOffTarget,
            ariaLabel: labels.allOff || "All off",
            variant: "pill",
          })}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "active_media") {
      const artHtml = widget.pictureUrl
        ? `<img src="${escapeHtml(widget.pictureUrl)}" alt="" loading="lazy" />`
        : `<ha-icon icon="${escapeHtml(widget.isTv ? "mdi:television" : "mdi:music-note")}"></ha-icon>`;
      const soundBarsHtml = widget.isPlaying
        ? renderSoundIndicatorHtml({ isPaused: false })
        : "";
      const extraTagHtml =
        widget.extraCount > 0
          ? `<span class="bento-pill-tag"><span>+${widget.extraCount}</span></span>`
          : "";
      return `
        <div class="bento-2x1-row">
          <span class="bento-media-art compact">${artHtml}</span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title bento-title-with-bars">
              ${soundBarsHtml}
              <span>${escapeHtml(widget.mediaTitle)}</span>
            </span>
            <span class="grid-subtitle">${escapeHtml(joinDistinctSubtitleParts([widget.mediaArtist, widget.playerName]) || item.name)}</span>
          </span>
          ${extraTagHtml}
          ${
            widget.entityId
              ? renderBentoInlineActionHtml({
                  icon: widget.isPlaying ? "mdi:pause" : "mdi:play",
                  actionName: "media_play_pause",
                  actionTarget: widget.entityId,
                  ariaLabel: widget.isPlaying ? labels.pause || "Pause" : labels.play || "Play",
                  variant: "icon",
                  isPrimary: true,
                })
              : ""
          }
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "energy_price" && Array.isArray(widget.slots) && widget.slots.length >= 2) {
      const sparkHtml = renderEnergySparklineSvg(widget.slots, {
        ariaLabel: labels.sparklineAria || "Upcoming electricity prices",
      });
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(widget.formattedPrice || item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          <div class="bento-2x1-spark">${sparkHtml}</div>
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "weather_now") {
      const alertHtml = widget.alertLabel
        ? `<span class="bento-mini-chip tone-${escapeHtml(widget.alertTone || "amber")}"><ha-icon icon="mdi:alert-outline"></ha-icon><span>${escapeHtml(widget.alertLabel)}</span></span>`
        : "";
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(widget.conditionLabel || item.subtitle)}</span>
          </span>
          <div class="bento-actions-row">
            ${alertHtml}
            ${widget.tempText ? `<span class="bento-kpi compact">${escapeHtml(widget.tempText)}</span>` : ""}
            ${chevronHtml}
          </div>
        </div>
      `;
    }

    if (widget?.type === "covers" && widget.canControl) {
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          <div class="bento-actions-row">
            ${renderBentoInlineActionHtml({
              icon: "mdi:arrow-up",
              actionName: "covers_open",
              ariaLabel: labels.openAll || "Open all",
              variant: "icon",
            })}
            ${renderBentoInlineActionHtml({
              icon: "mdi:arrow-down",
              actionName: "covers_close",
              ariaLabel: labels.closeAll || "Close all",
              variant: "icon",
            })}
            ${chevronHtml}
          </div>
        </div>
      `;
    }

    if (widget?.type === "indoor_air" && widget.fanEntityId) {
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${renderBentoInlineActionHtml({
            icon: "mdi:fan",
            label: labels.startFan || "Start fan",
            actionName: "fan_start",
            actionTarget: widget.fanEntityId,
            ariaLabel: labels.startFan || "Start fan",
            variant: "pill",
          })}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "active_appliances" && widget.stopEntityId) {
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${renderBentoInlineActionHtml({
            icon: widget.stopIcon || "mdi:stop",
            label: widget.stopLabel || labels.stop || "Stop",
            actionName: "appliance_stop",
            actionTarget: widget.stopEntityId,
            ariaLabel: widget.stopLabel || labels.stop || "Stop",
            variant: "pill",
          })}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "vehicle_preheat" && widget.preheatSlug) {
      const compactTempTag =
        widget.supportsTemperature && Number.isFinite(Number(widget.targetTemp))
          ? `${Number.isInteger(Number(widget.targetTemp)) ? Number(widget.targetTemp) : Number(widget.targetTemp).toFixed(1)}°`
          : "";
      const pillLabel = compactTempTag
        ? `${labels.preheat || "Preheat"} · ${compactTempTag}`
        : labels.preheat || "Preheat";
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${renderBentoInlineActionHtml({
            icon: "mdi:car-defrost-front",
            label: pillLabel,
            actionName: "vehicle_preheat",
            actionTarget: widget.preheatSlug,
            ariaLabel: pillLabel,
            variant: "pill",
          })}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "vehicle_active" && widget.lockEntityId) {
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${renderBentoInlineActionHtml({
            icon: "mdi:lock",
            label: labels.lock || "Lock",
            actionName: "vehicle_lock",
            actionTarget: widget.lockEntityId,
            ariaLabel: labels.lock || "Lock",
            variant: "pill",
          })}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "todo_list") {
      const topItem = widget.items?.[0]?.summary || item.subtitle;
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(topItem)}</span>
          </span>
          ${widget.countBadge ? `<span class="bento-pill-tag"><span>${escapeHtml(widget.countBadge)}</span></span>` : ""}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "rain_now") {
      const dotHtml = widget.isRainingNow
        ? `<span class="bento-live-dot is-blue"></span>`
        : "";
      const badgeHtml = widget.intensityBadge
        ? `<span class="bento-mini-chip tone-blue">${dotHtml}<span>${escapeHtml(widget.intensityBadge)}</span></span>`
        : dotHtml;
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${badgeHtml}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "alerts" || widget?.type === "weather_alerts" || widget?.type === "system_attention") {
      const tone = widget.badgeTone || (widget.type === "alerts" ? "red" : "orange");
      const dotToneClass = tone === "red" ? "is-red" : "is-orange";
      const badgeHtml = widget.badgeText
        ? `<span class="bento-mini-chip tone-${escapeHtml(tone)}"><span class="bento-live-dot ${dotToneClass}"></span><span>${escapeHtml(widget.badgeText)}</span></span>`
        : `<span class="bento-live-dot ${dotToneClass}"></span>`;
      return `
        <div class="bento-2x1-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="tile-text" style="flex:1 1 auto;">
            <span class="grid-title">${escapeHtml(item.name)}</span>
            <span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>
          </span>
          ${badgeHtml}
          ${chevronHtml}
        </div>
      `;
    }

    if (widget?.type === "custom_entity") {
      return renderCustomEntityBentoTileHtml({
        item,
        widget,
        sizeToken,
        isWide,
        isTall,
        iconBg,
        iconFg,
        iconMotionClass,
        chevronHtml,
        labels,
      });
    }

    return renderStandardSingleRow({
      icon: item.icon,
      iconBg,
      iconFg,
      iconExtraClass: iconMotionClass,
      title: item.name,
      subtitle: item.subtitle,
      rightHtml: chevronHtml,
    });
  }

  // 3. Tall 1x2 & 2x2 Bento layouts.
  if (isTall && widget?.type === "active_lights") {
    const offBtnHtml = widget.canTurnOff
      ? renderBentoInlineActionHtml({
          icon: "mdi:lightbulb-off-outline",
          label: labels.allOff || "All off",
          actionName: lightsOffActionName,
          actionTarget: lightsOffTarget,
          ariaLabel: labels.allOff || "All off",
          variant: "pill",
        })
      : "";
    const brightnessHtml =
      widget.avgBrightnessPercent > 0
        ? `<div class="bento-brightness-track"><div class="bento-brightness-fill" style="width:${Math.max(8, Math.min(100, widget.avgBrightnessPercent))}%;"></div></div>`
        : "";
    const bottomDetailsHtml =
      isWide && Array.isArray(widget.roomChips) && widget.roomChips.length > 0
        ? renderChipsHtml(widget.roomChips, 4)
        : `<span class="bento-sub">${escapeHtml(
            showChevron
              ? widget.roomsPreview
                ? `${item.name} · ${widget.roomsPreview}`
                : item.name
              : widget.roomsPreview || item.name
          )}</span>`;
    return `
      <div class="bento-top-row">
        <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
          <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
        </span>
        <div class="bento-actions-row">
          ${offBtnHtml}
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-bottom-stack">
        <div class="bento-metric-block">
          <span class="bento-kpi">${escapeHtml(widget.kpiText || item.subtitle || item.name)}</span>
          ${bottomDetailsHtml}
        </div>
        ${brightnessHtml}
      </div>
    `;
  }

  if (isTall && widget?.type === "active_media") {
    if (!isWide) {
      const artHtml = widget.pictureUrl
        ? `<img src="${escapeHtml(widget.pictureUrl)}" alt="" loading="lazy" />`
        : `<ha-icon icon="${escapeHtml(widget.isTv ? "mdi:television" : "mdi:music-note")}"></ha-icon>`;
      const countSuffix = widget.extraCount > 0 ? ` · +${widget.extraCount}` : "";
      const soundBarsHtml = widget.isPlaying
        ? renderSoundIndicatorHtml({ isPaused: false })
        : "";
      return `
        <div class="bento-top-row">
          <span class="bento-media-art compact">${artHtml}</span>
          ${
            widget.entityId
              ? renderBentoInlineActionHtml({
                  icon: widget.isPlaying ? "mdi:pause" : "mdi:play",
                  actionName: "media_play_pause",
                  actionTarget: widget.entityId,
                  ariaLabel: widget.isPlaying ? labels.pause || "Pause" : labels.play || "Play",
                  variant: "icon",
                  isPrimary: true,
                })
              : chevronHtml
          }
        </div>
        <div class="bento-metric-block">
          <span class="bento-label bento-title-with-bars">
            ${soundBarsHtml}
            <span>${escapeHtml(widget.mediaTitle)}</span>
          </span>
          <span class="bento-sub">${escapeHtml(`${widget.playerName}${countSuffix}`)}</span>
        </div>
      `;
    }

    const deckPlayers = Array.isArray(widget.players) ? widget.players : [];
    if (deckPlayers.length >= 2) {
      const rowsHtml = deckPlayers
        .map((player, idx) => {
          const artHtml = player.pictureUrl
            ? `<img src="${escapeHtml(player.pictureUrl)}" alt="" loading="lazy" />`
            : `<ha-icon icon="${escapeHtml(player.isTv ? "mdi:television" : "mdi:music-note")}"></ha-icon>`;
          const secondaryLine = joinDistinctSubtitleParts([player.mediaArtist, player.playerName]);
          const soundBarsHtml = player.isPlaying
            ? renderSoundIndicatorHtml({ isPaused: false })
            : "";
          const overflowPill =
            idx === 0 && widget.extraDeckCount > 0
              ? `<span class="bento-pill-tag"><span>+${widget.extraDeckCount}</span></span>`
              : "";
          return `
            <div class="bento-media-row">
              <span class="bento-media-art mini">${artHtml}</span>
              <div class="bento-media-row-meta">
                <div class="bento-top-row">
                  <span class="bento-label bento-title-with-bars">
                    ${soundBarsHtml}
                    <span>${escapeHtml(player.mediaTitle)}</span>
                  </span>
                  ${overflowPill}
                </div>
                <span class="bento-sub">${escapeHtml(secondaryLine || player.playerName)}</span>
              </div>
              ${renderBentoInlineActionHtml({
                icon: player.isPlaying ? "mdi:pause" : "mdi:play",
                actionName: "media_play_pause",
                actionTarget: player.entityId,
                ariaLabel: player.isPlaying ? labels.pause || "Pause" : labels.play || "Play",
                variant: "icon",
                isPrimary: player.isPlaying,
              })}
            </div>
          `;
        })
        .join("");
      return `<div class="bento-media-deck">${rowsHtml}</div>`;
    }

    const artHtml = widget.pictureUrl
      ? `<img src="${escapeHtml(widget.pictureUrl)}" alt="" loading="lazy" />`
      : `<ha-icon icon="${escapeHtml(widget.isTv ? "mdi:television" : "mdi:music-note")}"></ha-icon>`;
    const secondaryLine = joinDistinctSubtitleParts([
      widget.mediaArtist,
      widget.playerName,
      widget.isTv && widget.volumeTargetLabel ? widget.volumeTargetLabel : "",
    ]);
    const soundBarsHtml = widget.isPlaying
      ? renderSoundIndicatorHtml({ isPaused: false })
      : "";
    const progressBarHtml =
      widget.progressPercent !== null && widget.progressPercent !== undefined
        ? `<div class="bento-media-progress-track"><div class="bento-media-progress-fill" style="width:${widget.progressPercent}%;"></div></div>`
        : "";

    // Native-matched 2-zone single-player 2x2 card (matches mj-media-player-card & mj-tv-card):
    // Top row = artwork + sound bars/title/subtitle + transport/power buttons;
    // Bottom row = native interactive volume slider + % (or step controls) + optional progress track.
    if (isWide) {
      const volTarget = widget.volumeEntityId || widget.entityId || "";
      const hasNumericVolume = Boolean(
        widget.canVolumeSet &&
          volTarget &&
          widget.volumePercent !== null &&
          widget.volumePercent !== undefined
      );
      const hasStepVolume = Boolean(!hasNumericVolume && widget.canVolume && volTarget);
      const volIcon = widget.isMuted
        ? "mdi:volume-off"
        : widget.volumePercent === 0
          ? "mdi:volume-low"
          : "mdi:volume-high";

      let volumeRowHtml = "";
      if (hasNumericVolume) {
        const muteBtnHtml = widget.canMute
          ? `<span
              class="bento-inline-action variant-icon ${widget.isMuted ? "is-muted" : ""}"
              role="button"
              tabindex="0"
              data-bento-action="media_mute"
              data-bento-target="${escapeHtml(volTarget)}"
              aria-label="${escapeHtml(widget.isMuted ? labels.unmute || "Unmute" : labels.mute || "Mute")}"
            ><ha-ripple></ha-ripple><ha-icon icon="${volIcon}"></ha-icon></span>`
          : `<span class="bento-media-vol-static"><ha-icon icon="${volIcon}"></ha-icon></span>`;
        volumeRowHtml = `
          <div class="bento-media-volume-row">
            ${muteBtnHtml}
            ${renderNativeSliderHtml({
              value: widget.volumePercent,
              min: 0,
              max: 100,
              isCompact: true,
              ariaLabel: labels.volume || "Volume",
              dataAttrs: `data-bento-vol-slider="${escapeHtml(volTarget)}"`,
            })}
            <span class="bento-media-vol-pct" data-bento-vol-pct="${escapeHtml(volTarget)}">${widget.volumePercent}%</span>
          </div>
        `;
      } else if (hasStepVolume) {
        volumeRowHtml = `
          <div class="bento-media-step-row">
            ${renderBentoInlineActionHtml({
              icon: "mdi:volume-minus",
              actionName: "media_vol_down",
              actionTarget: volTarget,
              ariaLabel: labels.volDown || "Volume down",
              variant: "icon",
            })}
            ${
              widget.canMute
                ? renderBentoInlineActionHtml({
                    icon: volIcon,
                    actionName: "media_mute",
                    actionTarget: volTarget,
                    ariaLabel: widget.isMuted ? labels.unmute || "Unmute" : labels.mute || "Mute",
                    variant: "icon",
                  })
                : ""
            }
            ${renderBentoInlineActionHtml({
              icon: "mdi:volume-plus",
              actionName: "media_vol_up",
              actionTarget: volTarget,
              ariaLabel: labels.volUp || "Volume up",
              variant: "icon",
            })}
          </div>
        `;
      }

      const powerBtnHtml =
        widget.isTv && widget.canTurnOff && widget.entityId
          ? renderBentoInlineActionHtml({
              icon: "mdi:power",
              actionName: "media_power_off",
              actionTarget: widget.entityId,
              ariaLabel: labels.powerOff || "Turn off",
              variant: "icon",
            })
          : "";

      const subtitleLine = [
        widget.isPaused ? labels.paused || "Paused" : "",
        secondaryLine || item.name,
      ]
        .filter(Boolean)
        .join(" · ");

      return `
        <div class="bento-media-hero-top">
          <div class="bento-media-hero-identity">
            <span class="bento-media-art hero">${artHtml}</span>
            <div class="bento-media-meta">
              <span class="bento-media-hero-title bento-title-with-bars">
                ${soundBarsHtml}
                <span>${escapeHtml(widget.mediaTitle)}</span>
              </span>
              <span class="bento-sub">${escapeHtml(subtitleLine)}</span>
            </div>
          </div>
          <div class="bento-media-transport-group">
            ${powerBtnHtml}
            ${
              widget.canPrevTrack
                ? renderBentoInlineActionHtml({
                    icon: "mdi:skip-previous",
                    actionName: "media_prev",
                    actionTarget: widget.entityId,
                    ariaLabel: labels.prev || "Previous track",
                    variant: "icon",
                  })
                : ""
            }
            ${
              widget.entityId
                ? renderBentoInlineActionHtml({
                    icon: widget.isPlaying ? "mdi:pause" : "mdi:play",
                    actionName: "media_play_pause",
                    actionTarget: widget.entityId,
                    ariaLabel: widget.isPlaying ? labels.pause || "Pause" : labels.play || "Play",
                    variant: "icon",
                    isPrimary: true,
                  })
                : ""
            }
            ${
              widget.canNextTrack
                ? renderBentoInlineActionHtml({
                    icon: "mdi:skip-next",
                    actionName: "media_next",
                    actionTarget: widget.entityId,
                    ariaLabel: labels.next || "Next track",
                    variant: "icon",
                  })
                : ""
            }
            ${chevronHtml}
          </div>
        </div>
        ${
          volumeRowHtml || progressBarHtml
            ? `
              <div class="bento-media-hero-bottom">
                ${volumeRowHtml}
                ${progressBarHtml}
              </div>
            `
            : ""
        }
      `;
    }

    // Compact tall 1x2 single-player card: top artwork + title, bottom progress + transport controls.
    return `
      <div class="bento-media-hero-top">
        <div class="bento-media-hero-identity">
          <span class="bento-media-art compact">${artHtml}</span>
          <div class="bento-media-meta">
            <span class="bento-label bento-title-with-bars">
              ${soundBarsHtml}
              <span>${escapeHtml(widget.mediaTitle)}</span>
            </span>
            <span class="bento-sub">${escapeHtml(secondaryLine || item.name)}</span>
          </div>
        </div>
        ${chevronHtml}
      </div>
      <div class="bento-media-hero-bottom">
        ${progressBarHtml}
        <div class="bento-actions-row" style="justify-content: flex-end;">
          ${
            widget.canPrevTrack
              ? renderBentoInlineActionHtml({
                  icon: "mdi:skip-previous",
                  actionName: "media_prev",
                  actionTarget: widget.entityId,
                  ariaLabel: labels.prev || "Previous track",
                  variant: "icon",
                })
              : ""
          }
          ${
            widget.entityId
              ? renderBentoInlineActionHtml({
                  icon: widget.isPlaying ? "mdi:pause" : "mdi:play",
                  actionName: "media_play_pause",
                  actionTarget: widget.entityId,
                  ariaLabel: widget.isPlaying ? labels.pause || "Pause" : labels.play || "Play",
                  variant: "icon",
                  isPrimary: true,
                })
              : ""
          }
          ${
            widget.canNextTrack
              ? renderBentoInlineActionHtml({
                  icon: "mdi:skip-next",
                  actionName: "media_next",
                  actionTarget: widget.entityId,
                  ariaLabel: labels.next || "Next track",
                  variant: "icon",
                })
              : ""
          }
        </div>
      </div>
    `;
  }

  if (isTall && widget?.type === "energy_price") {
    const sparklineHtml = renderEnergySparklineSvg(widget.slots, {
      ariaLabel: labels.sparklineAria || "Upcoming electricity prices",
      axisSummary: isWide ? widget.axisSummary : null,
      nowLabel: labels.now || "Now",
    });
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <div class="bento-metric-block">
            <span class="bento-kpi compact">${escapeHtml(widget.formattedPrice || item.name)}</span>
            <span class="bento-sub">${escapeHtml(item.subtitle)}</span>
          </div>
        </div>
        ${chevronHtml}
      </div>
      ${sparklineHtml}
    `;
  }

  if (isTall && widget?.type === "calendar") {
    const extraTagHtml =
      isWide && widget.extraTodayLabel
        ? `<span class="bento-pill-tag"><span>${escapeHtml(widget.extraTodayLabel)}</span></span>`
        : "";
    const todoTagHtml =
      isWide && widget.todoBadge
        ? `<span class="bento-pill-tag"><ha-icon icon="mdi:checkbox-marked-outline"></ha-icon><span>${escapeHtml(widget.todoBadge)}</span></span>`
        : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="bento-label">${escapeHtml(widget.headerLabel || item.name)}</span>
        </div>
        <div class="bento-actions-row">
          ${extraTagHtml}
          ${todoTagHtml}
          ${chevronHtml}
        </div>
      </div>
      ${renderCalendarAgendaRowsHtml(widget.events || [], {
        maxRows: isWide ? 3 : 2,
        emptyLabel: widget.emptyLabel || labels.calendarEmpty || "",
      })}
    `;
  }

  if (isTall && widget?.type === "cameras") {
    const cams = Array.isArray(widget.cameras) ? widget.cameras.slice(0, isWide ? 2 : 1) : [];
    const hasOnlineCam = cams.some((cam) => cam.isOnline !== false);
    const activityPillHtml = widget.hasActivity
      ? `<span class="bento-mini-chip tone-red"><span class="bento-live-dot is-red"></span><span>${escapeHtml(widget.activityLabel || item.subtitle)}</span></span>`
      : `<span class="bento-pill-tag"><span class="bento-live-dot ${hasOnlineCam ? "is-green" : "is-muted"}"></span><span>${escapeHtml(item.subtitle)}</span></span>`;
    const thumbsHtml =
      cams.length > 0
        ? `
          <div class="bento-cam-grid ${cams.length === 1 ? "is-single" : ""}">
            ${cams
              .map((cam) => {
                const isOnline = cam.isOnline !== false;
                const dotClass = cam.hasActivity
                  ? "is-red"
                  : isOnline
                    ? "is-green"
                    : "is-muted";
                return `
                  <div class="bento-cam-thumb">
                    ${
                      cam.pictureUrl && isOnline
                        ? `<img src="${escapeHtml(cam.pictureUrl)}" alt="${escapeHtml(cam.name)}" loading="lazy" />`
                        : `<ha-icon icon="${isOnline ? "mdi:cctv" : "mdi:cctv-off"}"></ha-icon>`
                    }
                    <div class="bento-cam-overlay">
                      <span class="bento-live-dot ${dotClass}"></span>
                      <span>${escapeHtml(cam.name)}</span>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        `
        : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon || "mdi:cctv")}"></ha-icon>
          </span>
          <span class="bento-label">${escapeHtml(item.name)}</span>
        </div>
        <div class="bento-actions-row">
          ${activityPillHtml}
          ${chevronHtml}
        </div>
      </div>
      ${thumbsHtml}
    `;
  }

  if (isTall && widget?.type === "covers") {
    const controlsHtml = widget.canControl
      ? `
        <div class="bento-actions-row">
          ${renderBentoInlineActionHtml({
            icon: "mdi:arrow-up",
            actionName: "covers_open",
            ariaLabel: labels.openAll || "Open all",
            variant: "icon",
          })}
          ${renderBentoInlineActionHtml({
            icon: "mdi:arrow-down",
            actionName: "covers_close",
            ariaLabel: labels.closeAll || "Close all",
            variant: "icon",
          })}
          ${chevronHtml}
        </div>
      `
      : chevronHtml;
    return `
      <div class="bento-top-row">
        <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
          <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
        </span>
        ${controlsHtml}
      </div>
      <div class="bento-metric-block">
        <span class="bento-title">${escapeHtml(item.subtitle)}</span>
        <span class="bento-sub">${escapeHtml(widget.roomsPreview || item.name)}</span>
      </div>
    `;
  }

  if (isTall && (widget?.type === "heating" || widget?.type === "explore_climate")) {
    const rooms = Array.isArray(widget.heatingRooms)
      ? widget.heatingRooms.slice(0, isWide ? 3 : 2)
      : [];
    if (isWide && rooms.length > 0) {
      const headerRight = widget.kpiText
        ? `<span class="bento-kpi compact">${escapeHtml(widget.kpiText)}</span>`
        : "";
      return `
        <div class="bento-top-row">
          <div class="bento-top-left">
            <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
              <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
            </span>
            <div class="bento-metric-block">
              <span class="bento-label">${escapeHtml(item.name)}</span>
              ${widget.humidityText ? `<span class="bento-sub">${escapeHtml(widget.humidityText)}</span>` : ""}
            </div>
          </div>
          <div class="bento-actions-row">
            ${headerRight}
            ${chevronHtml}
          </div>
        </div>
        <div class="bento-room-rows">
          ${rooms
            .map(
              (room) => `
                <div class="bento-room-row">
                  <span class="bento-room-name">${escapeHtml(room.name)}</span>
                  <span class="bento-room-val">${escapeHtml(room.tempSummary)}</span>
                </div>
              `
            )
            .join("")}
        </div>
      `;
    }
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
        </div>
        <div class="bento-actions-row">
          ${widget.humidityBadge ? `<span class="bento-pill-tag"><ha-icon icon="mdi:water-percent"></ha-icon><span>${escapeHtml(widget.humidityBadge)}</span></span>` : ""}
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-metric-block">
        <span class="bento-title">${escapeHtml(widget.kpiText || item.subtitle || item.name)}</span>
        <span class="bento-sub">${escapeHtml(widget.metaText || item.name)}</span>
      </div>
    `;
  }

  if (isTall && widget?.type === "indoor_climate") {
    const badgeHtml = widget.heatingLabel
      ? `<span class="bento-mini-chip tone-red bento-icon-flame"><ha-icon icon="mdi:fire"></ha-icon><span>${escapeHtml(widget.heatingLabel)}</span></span>`
      : widget.humidityText
        ? `<span class="bento-pill-tag"><ha-icon icon="mdi:water-percent"></ha-icon><span>${escapeHtml(widget.humidityText)}</span></span>`
        : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
        </div>
        <div class="bento-actions-row">
          ${badgeHtml}
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-metric-block">
        <span class="bento-kpi">${escapeHtml(widget.tempText || item.subtitle)}</span>
        <span class="bento-sub">${escapeHtml(
          widget.heatingLabel
            ? isWide && widget.rangeText
              ? [widget.humidityText, widget.rangeText].filter(Boolean).join(" · ")
              : [widget.humidityText, item.name].filter(Boolean).join(" · ")
            : isWide && widget.rangeText
              ? [item.name, widget.rangeText].filter(Boolean).join(" · ")
              : item.name
        )}</span>
      </div>
    `;
  }

  if (isTall && widget?.type === "security_status") {
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
        </div>
        ${chevronHtml}
      </div>
      <div class="bento-metric-block">
        <span class="bento-title">${escapeHtml(item.subtitle || item.name)}</span>
        ${
          isWide && Array.isArray(widget.chips) && widget.chips.length > 0
            ? renderChipsHtml(widget.chips, 3)
            : `<span class="bento-sub">${escapeHtml(widget.detailText || item.name)}</span>`
        }
      </div>
    `;
  }

  if (isTall && widget?.type === "weather_now") {
    const alertHtml = widget.alertLabel
      ? `<span class="bento-mini-chip tone-${escapeHtml(widget.alertTone || "amber")}"><ha-icon icon="mdi:alert-outline"></ha-icon><span>${escapeHtml(widget.alertLabel)}</span></span>`
      : "";
    const rangeTagHtml =
      !alertHtml && widget.rangeText
        ? `<span class="bento-pill-tag"><span>${escapeHtml(widget.rangeText)}</span></span>`
        : "";
    if (!isWide) {
      return `
        <div class="bento-top-row">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${chevronHtml}
        </div>
        <div class="bento-metric-block">
          <span class="bento-kpi">${escapeHtml(widget.tempText || "--")}</span>
          <span class="bento-sub">${escapeHtml(
            [widget.conditionLabel || item.name, widget.rangeText].filter(Boolean).join(" · ")
          )}</span>
        </div>
      `;
    }
    const hourlySlots = Array.isArray(widget.hourlySlots) ? widget.hourlySlots.slice(0, 4) : [];
    const hourlyStripHtml =
      hourlySlots.length >= 2
        ? `
          <div class="bento-weather-hourly">
            ${hourlySlots
              .map(
                (slot) => `
                  <div class="bento-weather-hour ${slot.isWet ? "is-wet" : ""}">
                    <span class="bento-weather-hour-time">${escapeHtml(slot.timeLabel)}</span>
                    <ha-icon icon="${escapeHtml(slot.icon)}"></ha-icon>
                    <span class="bento-weather-hour-temp">${escapeHtml(slot.tempText)}</span>
                    ${slot.precipText ? `<span class="bento-weather-hour-precip">${escapeHtml(slot.precipText)}</span>` : ""}
                  </div>
                `
              )
              .join("")}
          </div>
        `
        : `
          <div class="bento-weather-hourly" aria-hidden="true">
            <div class="bento-weather-hour is-skeleton"><span class="bento-skel-bar short"></span><span class="bento-skel-dot"></span><span class="bento-skel-bar"></span></div>
            <div class="bento-weather-hour is-skeleton"><span class="bento-skel-bar short"></span><span class="bento-skel-dot"></span><span class="bento-skel-bar"></span></div>
            <div class="bento-weather-hour is-skeleton"><span class="bento-skel-bar short"></span><span class="bento-skel-dot"></span><span class="bento-skel-bar"></span></div>
            <div class="bento-weather-hour is-skeleton"><span class="bento-skel-bar short"></span><span class="bento-skel-dot"></span><span class="bento-skel-bar"></span></div>
          </div>
        `;
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <div class="bento-metric-block">
            <div class="bento-weather-hero-line">
              <span class="bento-kpi">${escapeHtml(widget.tempText || "--")}</span>
              ${widget.conditionLabel ? `<span class="bento-sub">${escapeHtml(widget.conditionLabel)}</span>` : ""}
            </div>
            ${widget.metaText ? `<span class="bento-weather-meta-line">${escapeHtml(widget.metaText)}</span>` : ""}
          </div>
        </div>
        <div class="bento-actions-row">
          ${alertHtml || rangeTagHtml}
          ${chevronHtml}
        </div>
      </div>
      ${hourlyStripHtml}
    `;
  }

  if (isTall && widget?.type === "rain_now") {
    const rainLiveDotHtml = widget.isRainingNow
      ? `<span class="bento-live-dot is-blue"></span>`
      : "";
    if (!isWide) {
      return `
        <div class="bento-top-row">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <div class="bento-actions-row">
            ${widget.intensityBadge ? `<span class="bento-mini-chip tone-blue">${rainLiveDotHtml}<span>${escapeHtml(widget.intensityBadge)}</span></span>` : rainLiveDotHtml}
            ${chevronHtml}
          </div>
        </div>
        <div class="bento-metric-block">
          <span class="bento-title">${escapeHtml(item.name)}</span>
          <span class="bento-sub">${escapeHtml(item.subtitle)}</span>
        </div>
      `;
    }
    const wetHours = Array.isArray(widget.hourlySlots) ? widget.hourlySlots.slice(0, 4) : [];
    const hourlyStripHtml =
      wetHours.length >= 2
        ? `
          <div class="bento-weather-hourly">
            ${wetHours
              .map(
                (slot) => `
                  <div class="bento-weather-hour ${slot.isWet ? "is-wet" : ""}">
                    <span class="bento-weather-hour-time">${escapeHtml(slot.timeLabel)}</span>
                    <ha-icon icon="${escapeHtml(slot.icon)}"></ha-icon>
                    <span class="bento-weather-hour-precip">${escapeHtml(slot.precipText || slot.tempText)}</span>
                  </div>
                `
              )
              .join("")}
          </div>
        `
        : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <div class="bento-metric-block">
            <span class="bento-label">${escapeHtml(item.name)}</span>
            <span class="bento-sub">${escapeHtml(item.subtitle)}</span>
          </div>
        </div>
        <div class="bento-actions-row">
          ${widget.intensityBadge ? `<span class="bento-mini-chip tone-blue">${rainLiveDotHtml}<span>${escapeHtml(widget.intensityBadge)}</span></span>` : rainLiveDotHtml}
          ${chevronHtml}
        </div>
      </div>
      ${hourlyStripHtml}
    `;
  }

  if (isTall && widget?.type === "todo_list") {
    const previewItems = Array.isArray(widget.items) ? widget.items.slice(0, isWide ? 3 : 2) : [];
    const completeLabel = labels.completeTask || "Mark complete";
    const listBodyHtml =
      previewItems.length > 0
        ? `
          <div class="bento-todo-list">
            ${previewItems
              .map((task) => {
                const taskKey = task.uid || task.summary;
                const actionPayload = `${task.todoId}||${taskKey}`;
                return `
                  <div class="bento-todo-row">
                    <span
                      class="bento-inline-action bento-todo-check"
                      role="button"
                      tabindex="0"
                      data-bento-action="todo_complete"
                      data-bento-target="${escapeHtml(actionPayload)}"
                      aria-label="${escapeHtml(`${completeLabel}: ${task.summary}`)}"
                      title="${escapeHtml(completeLabel)}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:checkbox-blank-circle-outline"></ha-icon>
                    </span>
                    <span class="bento-todo-row-text">${escapeHtml(task.summary)}</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        `
        : `<span class="bento-sub">${escapeHtml(item.subtitle)}</span>`;
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="bento-label">${escapeHtml(item.name)}</span>
        </div>
        <div class="bento-actions-row">
          ${widget.countBadge ? `<span class="bento-pill-tag"><span>${escapeHtml(widget.countBadge)}</span></span>` : ""}
          ${chevronHtml}
        </div>
      </div>
      ${listBodyHtml}
    `;
  }

  if (isTall && widget?.type === "vehicle_multi") {
    const vehicleRows = Array.isArray(widget.rows) ? widget.rows : [];
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <span class="bento-label">${escapeHtml(item.name)}</span>
        </div>
        ${chevronHtml}
      </div>
      ${
        vehicleRows.length > 0
          ? renderStatusRowsHtml(vehicleRows, 3)
          : `<div class="bento-metric-block"><span class="bento-title">${escapeHtml(item.subtitle || item.name)}</span></div>`
      }
    `;
  }

  if (isTall && widget?.type === "vehicle_active") {
    const lockBtnHtml = widget.lockEntityId
      ? renderBentoInlineActionHtml({
          icon: "mdi:lock",
          label: labels.lock || "Lock",
          actionName: "vehicle_lock",
          actionTarget: widget.lockEntityId,
          ariaLabel: labels.lock || "Lock",
          variant: "pill",
        })
      : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <div class="bento-metric-block">
            <span class="bento-label">${escapeHtml(item.name)}</span>
            <span class="bento-sub">${escapeHtml(item.subtitle)}</span>
          </div>
        </div>
        <div class="bento-actions-row">
          ${lockBtnHtml}
          ${chevronHtml}
        </div>
      </div>
      ${
        widget.batteryPercent !== null && widget.batteryPercent !== undefined
          ? renderVehicleBatteryBarHtml({
              percent: widget.batteryPercent,
              targetPercent: widget.targetPercent,
              isCharging: widget.isCharging,
              fillColor: iconFg,
              rightText: isWide ? widget.rightText : "",
            })
          : ""
      }
    `;
  }

  if (isTall && widget?.type === "vehicle_preheat") {
    const hasTempControls = Boolean(
      widget.supportsTemperature && Number.isFinite(Number(widget.targetTemp))
    );
    const tempDisplay =
      widget.targetTempText ||
      (hasTempControls
        ? `${Number.isInteger(Number(widget.targetTemp)) ? Number(widget.targetTemp) : Number(widget.targetTemp).toFixed(1)} ${widget.tempUnit || "°C"}`
        : "");
    const preheatPillLabel =
      !isWide && hasTempControls
        ? `${labels.preheat || "Preheat"}`
        : labels.preheat || "Preheat";
    const tempStepperHtml = hasTempControls
      ? `
        <div class="bento-preheat-controls">
          ${renderBentoInlineActionHtml({
            icon: "mdi:minus",
            actionName: "vehicle_preheat_step",
            actionTarget: "down",
            ariaLabel: `${item.name}: -`,
            variant: "icon",
          })}
          <span class="bento-preheat-temp">${escapeHtml(tempDisplay)}</span>
          ${renderBentoInlineActionHtml({
            icon: "mdi:plus",
            actionName: "vehicle_preheat_step",
            actionTarget: "up",
            ariaLabel: `${item.name}: +`,
            variant: "icon",
          })}
        </div>
      `
      : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
        </div>
        <div class="bento-actions-row">
          ${
            widget.preheatSlug
              ? renderBentoInlineActionHtml({
                  icon: "mdi:car-defrost-front",
                  label: preheatPillLabel,
                  actionName: "vehicle_preheat",
                  actionTarget: widget.preheatSlug,
                  ariaLabel: preheatPillLabel,
                  variant: "pill",
                })
              : ""
          }
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-bottom-stack">
        <div class="bento-metric-block">
          ${!isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
          <span class="bento-sub">${escapeHtml(item.subtitle)}</span>
        </div>
        ${tempStepperHtml}
      </div>
    `;
  }

  if (isTall && widget?.type === "indoor_air") {
    return `
      <div class="bento-top-row">
        <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
          <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
        </span>
        <div class="bento-actions-row">
          ${
            widget.fanEntityId
              ? renderBentoInlineActionHtml({
                  icon: "mdi:fan",
                  label: labels.startFan || "Start fan",
                  actionName: "fan_start",
                  actionTarget: widget.fanEntityId,
                  ariaLabel: labels.startFan || "Start fan",
                  variant: "pill",
                })
              : ""
          }
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-metric-block">
        <span class="bento-title">${escapeHtml(item.subtitle)}</span>
        <span class="bento-sub">${escapeHtml(item.name)}</span>
      </div>
    `;
  }

  if (isTall && widget?.type === "active_appliances") {
    return `
      <div class="bento-top-row">
        <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
          <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
        </span>
        <div class="bento-actions-row">
          ${
            widget.stopEntityId
              ? renderBentoInlineActionHtml({
                  icon: widget.stopIcon || "mdi:stop",
                  label: widget.stopLabel || labels.stop || "Stop",
                  actionName: "appliance_stop",
                  actionTarget: widget.stopEntityId,
                  ariaLabel: widget.stopLabel || labels.stop || "Stop",
                  variant: "pill",
                })
              : ""
          }
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-metric-block">
        <span class="bento-label">${escapeHtml(item.name)}</span>
        <span class="bento-sub">${escapeHtml(item.subtitle)}</span>
      </div>
    `;
  }

  if (isTall && (widget?.type === "system_attention" || widget?.type === "alerts" || widget?.type === "weather_alerts")) {
    const hasRows = Array.isArray(widget.issueRows) && widget.issueRows.length > 0;
    const hasChips = !hasRows && Array.isArray(widget.chips) && widget.chips.length > 0;
    const rawDesc = String(widget.description || "").trim();
    const normTitle = String(item.name || "").trim().toLowerCase();
    const descriptionText = rawDesc && rawDesc.toLowerCase() !== normTitle ? rawDesc : "";
    const resolvedHeaderSub = String(
      widget.headerSubtitle || (!hasRows && !hasChips && !descriptionText ? item.subtitle || "" : "")
    ).trim();
    const headerSubHtml = resolvedHeaderSub
      ? `<span class="bento-sub">${escapeHtml(resolvedHeaderSub)}</span>`
      : "";
    const rawDetail = String(widget.detailLine || "").trim();
    const normHeaderSub = resolvedHeaderSub.toLowerCase();
    const dedupedDetail =
      rawDetail &&
      rawDetail.toLowerCase() !== normTitle &&
      rawDetail.toLowerCase() !== normHeaderSub
        ? rawDetail
        : "";
    const alertDotToneClass =
      widget.badgeTone === "red" || widget.type === "alerts" ? "is-red" : "is-orange";
    const maxStatusRows = isWide ? 4 : 3;
    const overflowRowCount = hasRows ? Math.max(0, widget.issueRows.length - maxStatusRows) : 0;
    const bodyHtml = hasRows
      ? renderStatusRowsHtml(widget.issueRows, maxStatusRows)
      : isWide && descriptionText && hasChips
        ? `<p class="bento-alert-desc">${escapeHtml(descriptionText)}</p>${renderChipsHtml(widget.chips, 4)}`
        : hasChips
          ? renderChipsHtml(widget.chips, isWide ? 4 : 2)
          : descriptionText
            ? `<p class="bento-alert-desc">${escapeHtml(descriptionText)}</p>`
            : dedupedDetail
              ? `<span class="bento-sub">${escapeHtml(dedupedDetail)}</span>`
              : "";
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          <div class="bento-metric-block">
            <span class="bento-label">${escapeHtml(item.name)}</span>
            ${headerSubHtml}
          </div>
        </div>
        <div class="bento-actions-row">
          ${overflowRowCount > 0 ? `<span class="bento-pill-tag"><span>+${overflowRowCount}</span></span>` : ""}
          ${!hasRows && widget.badgeText ? `<span class="bento-mini-chip tone-${escapeHtml(widget.badgeTone || "orange")}"><span class="bento-live-dot ${alertDotToneClass}"></span><span>${escapeHtml(widget.badgeText)}</span></span>` : ""}
          ${chevronHtml}
        </div>
      </div>
      ${bodyHtml}
    `;
  }

  if (isTall && widget?.type === "explore_sensors") {
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
        </div>
        <div class="bento-actions-row">
          ${widget.countBadge ? `<span class="bento-pill-tag"><span>${escapeHtml(widget.countBadge)}</span></span>` : ""}
          ${chevronHtml}
        </div>
      </div>
      <div class="bento-metric-block">
        <span class="bento-title">${escapeHtml(widget.kpiText || item.subtitle)}</span>
        <span class="bento-sub">${escapeHtml(
          isWide && widget.rangeText
            ? `${item.name} · ${widget.rangeText}`
            : item.name
        )}</span>
      </div>
    `;
  }

  if (isTall && widget?.type === "explore_automations") {
    return `
      <div class="bento-top-row">
        <div class="bento-top-left">
          <span class="tile-icon-badge" style="background: ${iconBg}; color: ${iconFg};">
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
          </span>
          ${isWide ? `<span class="bento-label">${escapeHtml(item.name)}</span>` : ""}
        </div>
        ${chevronHtml}
      </div>
      <div class="bento-metric-block">
        <span class="bento-title">${escapeHtml(item.subtitle || item.name)}</span>
        <span class="bento-sub">${escapeHtml(widget.lastTriggeredText || item.name)}</span>
      </div>
    `;
  }

  if (isTall && widget?.type === "custom_entity") {
    return renderCustomEntityBentoTileHtml({
      item,
      widget,
      sizeToken,
      isWide,
      isTall,
      iconBg,
      iconFg,
      iconMotionClass,
      chevronHtml,
      labels,
    });
  }

  // Universal tall Bento fallback for any custom/static tile configured as 1x2 or 2x2.
  return `
    <div class="bento-top-row">
      <span class="tile-icon-badge ${iconMotionClass}" style="background: ${iconBg}; color: ${iconFg};">
        <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
      </span>
      ${chevronHtml}
    </div>
    <div class="bento-metric-block">
      <span class="bento-title">${escapeHtml(item.subtitle || item.name)}</span>
      <span class="bento-sub">${escapeHtml(item.subtitle ? item.name : "")}</span>
    </div>
  `;
}
