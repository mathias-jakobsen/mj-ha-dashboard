/**
 * Shared native dialogs for `custom:mj-todo-card`:
 * 1. `openTodoItemDialog` — edit task summary (`<ha-textfield>`), due date/time
 *    (native Material 3 Top-Layer calendar picker + quick date chips), notes (`<ha-textarea>`),
 *    move to another list, or delete — with instant optimistic close.
 * 2. `openTodoManageListsDialog` — configure cross-user list ownership (Shared vs. Private owner labels)
 *    and per-user visibility toggles using native `<ha-switch>` and header `Done` action.
 */

import {
  DIALOG_CONTENT_PADDING,
  HA_FONT_FAMILY,
  getDropdownTriggerCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./card_styles.js";
import {
  createAdaptiveDialogSession,
  openAnchoredTopLayerPopover,
} from "./dialog_host.js";
import {
  escapeHtml,
  openTopLayerDropdownMenu,
  showHassToast,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  TODO_FEATURE_CREATE,
  TODO_FEATURE_DELETE,
  TODO_FEATURE_SET_DESCRIPTION,
  TODO_FEATURE_SET_DUE_DATE,
  TODO_FEATURE_SET_DUE_DATETIME,
  TODO_FEATURE_UPDATE,
  discoverTodoOwnerCandidates,
  getTodoSupportedFeatures,
  resolveTodoListAccess,
  resolveTodoListOwnerNames,
  setTodoListOwnerLabels,
} from "../../strategy/helpers/todo.js";

const DIALOG_TRANSLATIONS = {
  en: {
    "item.create_title": "Add task",
    "item.create_action": "Add task",
    "item.list_label": "List",
    "item.edit_title": "Edit task",
    "item.summary": "Task",
    "item.summary_placeholder": "What needs to be done?",
    "item.due_date": "Due date",
    "item.due_datetime": "Due date & time",
    "item.pick_date": "Select due date",
    "item.no_due_date": "No due date",
    "item.clear_date": "Clear date",
    "item.quick_today": "Today",
    "item.quick_tomorrow": "Tomorrow",
    "item.quick_next_week": "Next week",
    "item.time_label": "Time",
    "item.prev_month": "Previous month",
    "item.next_month": "Next month",
    "item.description": "Notes",
    "item.description_placeholder": "Add details or notes...",
    "item.move_to": "Move to list",
    "item.stay_in_list": "Keep in {list}",
    "item.delete": "Delete",
    "item.cancel": "Cancel",
    "item.save": "Save",
    "item.back": "Back",
    "item.saved_toast": "Task updated",
    "item.deleted_toast": "Task deleted",
    "item.moved_toast": "Moved to {list}",
    "item.save_error": "Could not update task",
    "manage.title": "Manage lists",
    "manage.subtitle": "Choose who can see each list and toggle which lists appear in your view.",
    "manage.subtitle_user": "Toggle which to-do lists appear in your dashboard.",
    "manage.access_shared": "Shared",
    "manage.access_everyone": "Shared (everyone)",
    "manage.access_private_only": "Only {names}",
    "manage.access_yaml": "Configured in YAML",
    "manage.show_for_me": "Show in my view",
    "manage.hidden_for_me": "Hidden for me",
    "manage.active_count_one": "1 active",
    "manage.active_count_other": "{count} active",
    "manage.access_saved": "Updated access for {list}",
    "manage.access_error": "Could not update list access",
    "manage.no_lists": "No to-do lists found in Home Assistant.",
    "manage.done": "Done",
    "manage.owner_picker_label": "List access",
    "manage.private_badge": "Private",
  },
  da: {
    "item.create_title": "Tilføj opgave",
    "item.create_action": "Tilføj opgave",
    "item.list_label": "Liste",
    "item.edit_title": "Redigér opgave",
    "item.summary": "Opgave",
    "item.summary_placeholder": "Hvad skal gøres?",
    "item.due_date": "Forfaldsdato",
    "item.due_datetime": "Forfaldsdato & tidspunkt",
    "item.pick_date": "Vælg forfaldsdato",
    "item.no_due_date": "Ingen forfaldsdato",
    "item.clear_date": "Ryd dato",
    "item.quick_today": "I dag",
    "item.quick_tomorrow": "I morgen",
    "item.quick_next_week": "Næste uge",
    "item.time_label": "Klokkeslæt",
    "item.prev_month": "Forrige måned",
    "item.next_month": "Næste måned",
    "item.description": "Noter",
    "item.description_placeholder": "Tilføj detaljer eller noter...",
    "item.move_to": "Flyt til liste",
    "item.stay_in_list": "Behold i {list}",
    "item.delete": "Slet",
    "item.cancel": "Annuller",
    "item.save": "Gem",
    "item.back": "Tilbage",
    "item.saved_toast": "Opgave opdateret",
    "item.deleted_toast": "Opgave slettet",
    "item.moved_toast": "Flyttet til {list}",
    "item.save_error": "Kunne ikke opdatere opgaven",
    "manage.title": "Administrer lister",
    "manage.subtitle": "Vælg hvem der kan se hver liste, og slå til/fra hvilke lister der vises hos dig.",
    "manage.subtitle_user": "Slå til/fra hvilke opgavelister der vises i dit dashboard.",
    "manage.access_shared": "Delt",
    "manage.access_everyone": "Delt (alle)",
    "manage.access_private_only": "Kun {names}",
    "manage.access_yaml": "Konfigureret i YAML",
    "manage.show_for_me": "Vis i min oversigt",
    "manage.hidden_for_me": "Skjult for mig",
    "manage.active_count_one": "1 aktiv",
    "manage.active_count_other": "{count} aktive",
    "manage.access_saved": "Adgang opdateret for {list}",
    "manage.access_error": "Kunne ikke opdatere listeadgang",
    "manage.no_lists": "Ingen opgavelister fundet i Home Assistant.",
    "manage.done": "Færdig",
    "manage.owner_picker_label": "Listeadgang",
    "manage.private_badge": "Privat",
  },
};

function translateDialog(key, language = "en", replacements = {}) {
  const dictionary = DIALOG_TRANSLATIONS[language] || DIALOG_TRANSLATIONS.en;
  let template = dictionary[key] ?? DIALOG_TRANSLATIONS.en[key] ?? key;
  for (const [token, value] of Object.entries(replacements)) {
    template = template.replaceAll(`{${token}}`, String(value));
  }
  return template;
}

function getListFriendlyName(hass, entityId) {
  return String(
    hass?.states?.[entityId]?.attributes?.friendly_name ||
      entityId.replace(/^todo\./, "").replace(/_/g, " ")
  ).trim();
}

function toIsoDateString(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToTodayIso(daysOffset) {
  const dateObj = new Date();
  dateObj.setHours(12, 0, 0, 0);
  dateObj.setDate(dateObj.getDate() + daysOffset);
  return toIsoDateString(dateObj);
}

function parseDueDateAndTime(rawDue) {
  const clean = String(rawDue || "").trim();
  if (!clean) {
    return { datePart: "", timePart: "" };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return { datePart: clean, timePart: "" };
  }
  const parsed = new Date(clean);
  if (Number.isNaN(parsed.getTime())) {
    const matchDate = clean.match(/^(\d{4}-\d{2}-\d{2})/);
    const matchTime = clean.match(/[T ](\d{2}:\d{2})/);
    return {
      datePart: matchDate ? matchDate[1] : "",
      timePart: matchTime ? matchTime[1] : "",
    };
  }
  return {
    datePart: toIsoDateString(parsed),
    timePart: `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`,
  };
}

function formatLocalizedDateLabel(datePart, timePart, language, includeTime) {
  if (!datePart) {
    return translateDialog("item.no_due_date", language);
  }
  const parts = datePart.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return datePart;
  }
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  const locale = language === "da" ? "da-DK" : "en-US";
  const formattedDate = dateObj.toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const capitalized = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
  if (includeTime && timePart) {
    return `${capitalized} · ${timePart}`;
  }
  return capitalized;
}

function getWeekdayLabels(language) {
  const locale = language === "da" ? "da-DK" : "en-US";
  // 2024-01-01 is a Monday, so Mon..Sun stays consistent for European & HA calendars.
  const labels = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const d = new Date(2024, 0, 1 + offset);
    const shortName = d.toLocaleDateString(locale, { weekday: "short" }).replace(/\.$/, "");
    labels.push(shortName.charAt(0).toUpperCase() + shortName.slice(1, 3));
  }
  return labels;
}

/**
 * Opens a Material 3 Top-Layer calendar picker popover anchored to the due-date trigger button
 * so date picking always matches Home Assistant's theme, locale, and Top Layer stacking.
 */
function openMaterialDatePickerPopover({
  hostElement,
  mountContainer,
  triggerElement,
  selectedDateIso,
  language,
  onSelectDate,
  onClose,
}) {
  const todayIso = toIsoDateString(new Date());
  const initialParts = selectedDateIso ? selectedDateIso.split("-").map(Number) : null;
  let viewYear =
    initialParts && initialParts.length === 3 ? initialParts[0] : new Date().getFullYear();
  let viewMonth =
    initialParts && initialParts.length === 3 ? initialParts[1] - 1 : new Date().getMonth();

  const popover = openAnchoredTopLayerPopover({
    hostElement,
    mountContainer,
    triggerElement,
    minWidth: 300,
    maxWidth: 320,
    preferredPlacement: "below",
    onClose,
  });
  if (!popover) {
    return null;
  }

  const locale = language === "da" ? "da-DK" : "en-US";
  const weekdays = getWeekdayLabels(language);
  let isInitialCalendarRender = true;

  const renderCalendar = () => {
    const shouldAnimatePopIn = isInitialCalendarRender;
    isInitialCalendarRender = false;
    const monthDate = new Date(viewYear, viewMonth, 1);
    const rawMonthTitle = monthDate.toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    });
    const monthTitle = rawMonthTitle.charAt(0).toUpperCase() + rawMonthTitle.slice(1);
    const firstWeekdayMondayBased = (monthDate.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const dayCells = [];
    for (let blank = 0; blank < firstWeekdayMondayBased; blank += 1) {
      dayCells.push(`<span class="cal-day-spacer"></span>`);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDateString(new Date(viewYear, viewMonth, day));
      const isSelected = iso === selectedDateIso;
      const isToday = iso === todayIso;
      dayCells.push(`
        <button
          type="button"
          class="cal-day-btn ${isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""}"
          data-cal-date="${iso}"
          aria-pressed="${isSelected ? "true" : "false"}"
        >
          <ha-ripple></ha-ripple>
          <span>${day}</span>
        </button>
      `);
    }

    popover.shadowRoot.innerHTML = `
      <style>
        :host {
          font-family: ${HA_FONT_FAMILY};
          color: var(--primary-text-color);
          ${getMotionTokensCss()}
        }
        * { box-sizing: border-box; }
        ${getSharedKeyframesCss()}
        ${getReducedMotionCss()}
        .cal-panel {
          position: fixed;
          pointer-events: auto;
          border-radius: 18px;
          padding: 14px;
          background-color: var(--ha-card-background, var(--card-background-color));
          background-image: linear-gradient(
            color-mix(in srgb, var(--primary-text-color) 4%, transparent),
            color-mix(in srgb, var(--primary-text-color) 4%, transparent)
          );
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
        }
        .cal-panel.is-entering {
          animation: mjPopoverIn 150ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1));
        }
        .cal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          gap: 6px;
        }
        .cal-month-title {
          font-size: 14.5px;
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .cal-nav-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          cursor: pointer;
          overflow: hidden;
          --mdc-icon-size: 20px;
        }
        .cal-nav-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        }
        .cal-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          margin-bottom: 4px;
        }
        .cal-weekday {
          text-align: center;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          padding: 4px 0;
        }
        .cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
        }
        .cal-day-spacer {
          height: 36px;
        }
        .cal-day-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 36px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
        }
        .cal-day-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        }
        .cal-day-btn.is-today {
          border-color: var(--primary-color, #03a9f4);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .cal-day-btn.is-selected {
          background: var(--primary-color, #03a9f4);
          border-color: transparent;
          color: var(--text-primary-color, #ffffff);
          font-weight: 600;
        }
        .cal-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 10px;
          padding-top: 8px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
        }
        .cal-foot-btn {
          position: relative;
          height: 32px;
          padding: 0 12px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--primary-color, #03a9f4);
          font-family: ${HA_FONT_FAMILY};
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          overflow: hidden;
        }
        .cal-foot-btn.is-muted {
          color: var(--secondary-text-color);
        }
        ${getNativeRippleSurfaceCss()}
        ${getReducedMotionCss()}
      </style>
      <div class="cal-panel ${shouldAnimatePopIn ? "is-entering" : ""}" id="cal-panel" role="dialog" aria-label="${escapeHtml(translateDialog("item.pick_date", language))}">
        <div class="cal-header">
          <button type="button" class="cal-nav-btn" id="cal-prev-btn" aria-label="${escapeHtml(translateDialog("item.prev_month", language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
          <span class="cal-month-title">${escapeHtml(monthTitle)}</span>
          <button type="button" class="cal-nav-btn" id="cal-next-btn" aria-label="${escapeHtml(translateDialog("item.next_month", language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>
        <div class="cal-weekdays">
          ${weekdays.map((wd) => `<span class="cal-weekday">${escapeHtml(wd)}</span>`).join("")}
        </div>
        <div class="cal-grid">
          ${dayCells.join("")}
        </div>
        <div class="cal-footer">
          <button type="button" class="cal-foot-btn is-muted" id="cal-clear-btn">
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translateDialog("item.clear_date", language))}</span>
          </button>
          <button type="button" class="cal-foot-btn" id="cal-today-btn">
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translateDialog("item.quick_today", language))}</span>
          </button>
        </div>
      </div>
    `;

    const panelEl = popover.shadowRoot.getElementById("cal-panel");
    popover.positionPanel(panelEl, { align: "left", gap: 6 });

    popover.shadowRoot.getElementById("cal-prev-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      renderCalendar();
    });
    popover.shadowRoot.getElementById("cal-next-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      renderCalendar();
    });
    popover.shadowRoot.getElementById("cal-clear-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      onSelectDate("");
      popover.close();
    });
    popover.shadowRoot.getElementById("cal-today-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      onSelectDate(todayIso);
      popover.close();
    });
    popover.shadowRoot.querySelectorAll("[data-cal-date]").forEach((btnEl) => {
      btnEl.addEventListener("click", () => {
        const pickedIso = btnEl.getAttribute("data-cal-date") || "";
        triggerHaptic("selection");
        onSelectDate(pickedIso);
        popover.close();
      });
    });
  };

  renderCalendar();
  return popover;
}

function getSharedDialogStyles() {
  return `
    :host {
      display: block;
      font-family: ${HA_FONT_FAMILY};
      color: var(--primary-text-color);
      ${getMotionTokensCss()}
    }
    * {
      box-sizing: border-box;
    }
    .todo-dlg-root {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: ${DIALOG_CONTENT_PADDING};
      scroll-padding-bottom: 24px;
      contain: layout style;
      font-family: ${HA_FONT_FAMILY};
      color: var(--primary-text-color);
    }
    .todo-dlg-root.is-inline {
      padding: 4px 0 8px;
    }
    .todo-dlg-hint {
      font-size: 13.5px;
      line-height: 1.45;
      color: var(--secondary-text-color);
    }
    .todo-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .todo-field-label {
      font-size: 12.5px;
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    .todo-field ha-input,
    .todo-field ha-textfield,
    .todo-field ha-textarea {
      display: block;
      width: 100%;
    }
    .todo-field ha-textarea {
      min-height: 76px;
      --ha-textarea-padding-bottom: 0;
    }
    .todo-fallback-input,
    .todo-fallback-textarea {
      width: 100%;
      padding: 14px 16px;
      border-radius: 4px 4px 0 0;
      border: none;
      border-bottom: 1px solid var(--mdc-text-field-idle-line-color, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.38));
      background: var(--mdc-text-field-fill-color, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06));
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 15px;
      outline: none;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .todo-fallback-input {
      height: 54px;
    }
    .todo-fallback-textarea {
      min-height: 90px;
      resize: vertical;
      line-height: 1.45;
    }
    .todo-fallback-input:focus,
    .todo-fallback-textarea:focus {
      border-bottom: 2px solid var(--primary-color, #03a9f4);
    }
    .todo-date-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .todo-date-trigger {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex: 1;
      min-height: 48px;
      padding: 0 14px;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.28));
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.07));
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 14.5px;
      font-weight: 500;
      cursor: pointer;
      overflow: hidden;
      text-align: left;
      -webkit-tap-highlight-color: transparent;
    }
    .todo-date-trigger.is-empty {
      color: var(--secondary-text-color);
      font-weight: 400;
    }
    .todo-date-trigger-left {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .todo-date-trigger ha-icon {
      --mdc-icon-size: 19px;
      color: var(--primary-color, #03a9f4);
      flex-shrink: 0;
    }
    .todo-date-trigger.is-empty ha-icon {
      color: var(--secondary-text-color);
    }
    .todo-date-clear-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 999px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
      background: transparent;
      color: var(--secondary-text-color);
      cursor: pointer;
      flex-shrink: 0;
      overflow: hidden;
      --mdc-icon-size: 18px;
    }
    .todo-quick-dates {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .todo-quick-chip {
      position: relative;
      display: inline-flex;
      align-items: center;
      height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
      background: transparent;
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      overflow: hidden;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    }
    .todo-quick-chip.is-selected {
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      font-weight: 600;
    }
    .todo-time-input {
      height: 48px;
      padding: 0 12px;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.28));
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.07));
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 14px;
      color-scheme: inherit;
    }
    ${getDropdownTriggerCss(".todo-move-trigger")}
    .todo-move-trigger {
      width: 100%;
      justify-content: space-between;
      min-height: 46px;
      padding: 0 14px;
      border-radius: 12px;
      font-size: 14px;
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
    }
    .todo-move-trigger .mj-dropdown-label {
      flex: 1;
      text-align: left;
    }
    .todo-dlg-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
    }
    .todo-dlg-actions-right {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: auto;
    }
    .todo-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      min-height: 40px;
      padding: 0 18px;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      -webkit-tap-highlight-color: transparent;
    }
    .todo-btn ha-icon {
      --mdc-icon-size: 18px;
      width: 18px;
      height: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .todo-btn.is-secondary {
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
      border-color: var(--divider-color, rgba(150, 150, 150, 0.22));
    }
    .todo-btn.is-primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-weight: 600;
    }
    .todo-btn.is-danger {
      color: var(--error-color, #f44336);
      background: rgba(var(--rgb-error-color, 244, 67, 54), 0.12);
    }
    .todo-btn:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .todo-btn:focus-visible,
    .todo-scope-pill:focus-visible,
    .todo-date-trigger:focus-visible,
    .todo-quick-chip:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: -2px;
    }
    .manage-list-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .manage-list-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 16px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.18));
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.05));
      transition: opacity 150ms ease;
    }
    .manage-list-row.is-hidden-self {
      opacity: 0.58;
    }
    .manage-list-main {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1;
    }
    .manage-list-icon {
      width: 38px;
      height: 38px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
      color: var(--primary-color, #03a9f4);
      --mdc-icon-size: 20px;
    }
    .manage-list-icon.is-private {
      background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.16);
      color: var(--purple-color, #ab47bc);
    }
    .manage-list-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 2px;
    }
    .manage-list-name {
      font-size: 14.5px;
      font-weight: 500;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .manage-list-meta {
      font-size: 12.5px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .manage-list-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    ${getDropdownTriggerCss(".todo-scope-pill")}
    .todo-scope-pill {
      min-height: 36px;
      padding: 0 12px;
      font-size: 13px;
      max-width: 168px;
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
    }
    .todo-scope-pill.is-private {
      border-color: rgba(var(--rgb-purple-color, 156, 39, 176), 0.38);
      background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.13);
      color: var(--purple-color, #ab47bc);
    }
    .todo-yaml-tag {
      display: inline-flex;
      align-items: center;
      height: 28px;
      padding: 0 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
    }
    ${getNativeRippleSurfaceCss()}
    ${getReducedMotionCss()}
  `;
}

function getDialogFooterStyles() {
  return `
    :host {
      display: block;
      width: 100%;
      font-family: ${HA_FONT_FAMILY};
      color: var(--primary-text-color);
      ${getMotionTokensCss()}
    }
    * {
      box-sizing: border-box;
    }
    .todo-dlg-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
    }
    .todo-dlg-actions-right {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: auto;
    }
    .todo-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      min-height: 40px;
      padding: 0 18px;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      -webkit-tap-highlight-color: transparent;
    }
    .todo-btn ha-icon {
      --mdc-icon-size: 18px;
      width: 18px;
      height: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .todo-btn.is-secondary {
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
      border-color: var(--divider-color, rgba(150, 150, 150, 0.22));
    }
    .todo-btn.is-primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-weight: 600;
    }
    .todo-btn.is-danger {
      color: var(--error-color, #f44336);
      background: rgba(var(--rgb-error-color, 244, 67, 54), 0.12);
    }
    .todo-btn:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .todo-btn:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: -2px;
    }
    ${getNativeRippleSurfaceCss()}
    ${getReducedMotionCss()}
  `;
}

/**
 * Opens a native adaptive dialog to edit a single to-do item using native HA inputs
 * (`<ha-textfield>`, `<ha-textarea>`, Material 3 Top-Layer calendar picker) and instant
 * optimistic dismissal so saving feels instantaneous.
 *
 * @param {Object} params - Dialog options and callbacks.
 */
/**
 * Builds the shared Shadow DOM form body + footer controls for creating or editing a to-do item.
 * Reused identically by both `openTodoItemDialog` (`<ha-dialog>` on standalone `/todo` page)
 * and `mountTodoItemInlineEditor` (in-place editor inside `#todo` popup to eliminate stacked sheets).
 */
function createTodoItemEditorSurface({
  hostElement,
  hass,
  language = "en",
  mode = "edit",
  sourceEntityId,
  item,
  targetLists = [],
  isInline = false,
  getPopoverMountContainer = null,
  onSave,
  onMove,
  onDelete,
  onDismiss,
}) {
  const isCreateMode = mode === "create";
  const features = getTodoSupportedFeatures(hass, sourceEntityId);
  const canCreate = (features & TODO_FEATURE_CREATE) !== 0;
  const canUpdate = (features & TODO_FEATURE_UPDATE) !== 0;
  const canEditFields = isCreateMode ? canCreate : canUpdate;
  const canDelete = !isCreateMode && (features & TODO_FEATURE_DELETE) !== 0;
  const canSetDueDate = (features & TODO_FEATURE_SET_DUE_DATE) !== 0;
  const canSetDueDatetime = (features & TODO_FEATURE_SET_DUE_DATETIME) !== 0;
  const canSetDescription = (features & TODO_FEATURE_SET_DESCRIPTION) !== 0;
  const otherLists = (Array.isArray(targetLists) ? targetLists : []).filter(
    (entityId) => entityId && entityId !== sourceEntityId
  );

  const sourceListName = getListFriendlyName(hass, sourceEntityId);
  const initialDue = parseDueDateAndTime(item.due);
  const supportsTime = canSetDueDatetime;
  let draftSummary = String(item.summary || "");
  let draftDatePart = initialDue.datePart;
  let draftTimePart = initialDue.timePart;
  let draftDescription = String(item.description || "");
  let selectedTargetEntityId = sourceEntityId;
  let closeDropdownFn = null;
  let activeDatePopover = null;
  let isSubmitted = false;

  const contentHost = document.createElement("div");
  const shadow = contentHost.attachShadow({ mode: "open" });

  const footerHost = document.createElement("div");
  footerHost.style.width = "100%";
  footerHost.style.boxSizing = "border-box";
  const footerShadow = footerHost.attachShadow({ mode: "open" });
  let focusScrollTimer = null;
  let clearPendingFocusReveal = () => {};

  const resolvePopoverMount = () => {
    const resolved = typeof getPopoverMountContainer === "function" ? getPopoverMountContainer() : null;
    return resolved || document.body;
  };

  const destroy = () => {
    clearPendingFocusReveal();
    if (focusScrollTimer !== null) {
      window.clearTimeout(focusScrollTimer);
      focusScrollTimer = null;
    }
    if (closeDropdownFn) {
      closeDropdownFn();
      closeDropdownFn = null;
    }
    if (activeDatePopover) {
      activeDatePopover.close({ immediate: true });
      activeDatePopover = null;
    }
  };

  const todayIso = addDaysToTodayIso(0);
  const tomorrowIso = addDaysToTodayIso(1);
  const nextWeekIso = addDaysToTodayIso(7);

  const updateDateDisplayInPlace = () => {
    const triggerEl = shadow.getElementById("todo-date-trigger");
    const labelEl = shadow.getElementById("todo-date-label");
    const clearBtn = shadow.getElementById("todo-date-clear-btn");
    const timeInput = shadow.getElementById("todo-time-input");
    if (triggerEl) {
      triggerEl.classList.toggle("is-empty", !draftDatePart);
    }
    if (labelEl) {
      labelEl.textContent = formatLocalizedDateLabel(
        draftDatePart,
        draftTimePart,
        language,
        supportsTime && Boolean(draftTimePart)
      );
    }
    if (clearBtn) {
      clearBtn.hidden = !draftDatePart;
    }
    if (timeInput) {
      timeInput.hidden = !draftDatePart;
      if (!draftDatePart) {
        draftTimePart = "";
        timeInput.value = "";
      }
    }
    shadow.querySelectorAll("[data-quick-date]").forEach((chipEl) => {
      chipEl.classList.toggle("is-selected", chipEl.getAttribute("data-quick-date") === draftDatePart);
    });
  };

  const targetName = isCreateMode
    ? getListFriendlyName(hass, selectedTargetEntityId)
    : selectedTargetEntityId === sourceEntityId
      ? translateDialog("item.stay_in_list", language, { list: sourceListName })
      : getListFriendlyName(hass, selectedTargetEntityId);

  shadow.innerHTML = `
    <style>${getSharedDialogStyles()}</style>
    <div class="todo-dlg-root ${isInline ? "is-inline" : ""}">
      <div class="todo-field">
        <span class="todo-field-label">${escapeHtml(translateDialog("item.summary", language))}</span>
        <div id="todo-summary-slot"></div>
      </div>
      ${
        canSetDueDate || canSetDueDatetime
          ? `
            <div class="todo-field">
              <span class="todo-field-label">${escapeHtml(
                translateDialog(supportsTime ? "item.due_datetime" : "item.due_date", language)
              )}</span>
              <div class="todo-date-row">
                <button
                  type="button"
                  class="todo-date-trigger ${draftDatePart ? "" : "is-empty"}"
                  id="todo-date-trigger"
                  ${canEditFields ? "" : "disabled"}
                >
                  <ha-ripple></ha-ripple>
                  <span class="todo-date-trigger-left">
                    <ha-icon icon="mdi:calendar-month-outline"></ha-icon>
                    <span id="todo-date-label">${escapeHtml(
                      formatLocalizedDateLabel(
                        draftDatePart,
                        draftTimePart,
                        language,
                        supportsTime && Boolean(draftTimePart)
                      )
                    )}</span>
                  </span>
                  <ha-icon icon="mdi:chevron-down" style="color: var(--secondary-text-color);"></ha-icon>
                </button>
                ${
                  supportsTime
                    ? `
                      <input
                        type="time"
                        class="todo-time-input"
                        id="todo-time-input"
                        value="${escapeHtml(draftTimePart)}"
                        aria-label="${escapeHtml(translateDialog("item.time_label", language))}"
                        ${draftDatePart ? "" : "hidden"}
                        ${canEditFields ? "" : "disabled"}
                      />
                    `
                    : ""
                }
                <button
                  type="button"
                  class="todo-date-clear-btn"
                  id="todo-date-clear-btn"
                  aria-label="${escapeHtml(translateDialog("item.clear_date", language))}"
                  title="${escapeHtml(translateDialog("item.clear_date", language))}"
                  ${draftDatePart && canEditFields ? "" : "hidden"}
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              </div>
              ${
                canEditFields
                  ? `
                    <div class="todo-quick-dates">
                      <button type="button" class="todo-quick-chip ${draftDatePart === todayIso ? "is-selected" : ""}" data-quick-date="${todayIso}">
                        <ha-ripple></ha-ripple>
                        <span>${escapeHtml(translateDialog("item.quick_today", language))}</span>
                      </button>
                      <button type="button" class="todo-quick-chip ${draftDatePart === tomorrowIso ? "is-selected" : ""}" data-quick-date="${tomorrowIso}">
                        <ha-ripple></ha-ripple>
                        <span>${escapeHtml(translateDialog("item.quick_tomorrow", language))}</span>
                      </button>
                      <button type="button" class="todo-quick-chip ${draftDatePart === nextWeekIso ? "is-selected" : ""}" data-quick-date="${nextWeekIso}">
                        <ha-ripple></ha-ripple>
                        <span>${escapeHtml(translateDialog("item.quick_next_week", language))}</span>
                      </button>
                    </div>
                  `
                  : ""
              }
            </div>
          `
          : ""
      }
      ${
        canSetDescription
          ? `
            <div class="todo-field">
              <span class="todo-field-label">${escapeHtml(translateDialog("item.description", language))}</span>
              <div id="todo-desc-slot"></div>
            </div>
          `
          : ""
      }
      ${
        otherLists.length > 0 && (isCreateMode || canDelete)
          ? `
            <div class="todo-field">
              <span class="todo-field-label">${escapeHtml(
                translateDialog(isCreateMode ? "item.list_label" : "item.move_to", language)
              )}</span>
              <button
                type="button"
                class="todo-move-trigger"
                id="todo-move-trigger"
                aria-haspopup="listbox"
                aria-expanded="false"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${isCreateMode ? "mdi:format-list-checks" : "mdi:folder-move-outline"}"></ha-icon>
                <span class="mj-dropdown-label" id="todo-move-label">${escapeHtml(targetName)}</span>
                <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
              </button>
            </div>
          `
          : ""
      }
    </div>
  `;

  footerShadow.innerHTML = `
    <style>${getDialogFooterStyles()}</style>
    <div class="todo-dlg-actions">
      ${
        canDelete
          ? `
            <button type="button" class="todo-btn is-danger" id="todo-delete-btn">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:delete-outline"></ha-icon>
              <span>${escapeHtml(translateDialog("item.delete", language))}</span>
            </button>
          `
          : `<span></span>`
      }
      <div class="todo-dlg-actions-right">
        <button type="button" class="todo-btn is-secondary" id="todo-cancel-btn">
          <ha-ripple></ha-ripple>
          <span>${escapeHtml(translateDialog("item.cancel", language))}</span>
        </button>
        <button type="button" class="todo-btn is-primary" id="todo-save-btn">
          <ha-ripple></ha-ripple>
          <span>${escapeHtml(
            translateDialog(isCreateMode ? "item.create_action" : "item.save", language)
          )}</span>
        </button>
      </div>
    </div>
  `;

  // Mount native <ha-input> (HA 2026/2027) or legacy <ha-textfield> for summary.
  const summarySlot = shadow.getElementById("todo-summary-slot");
  let summaryEl = null;
  const hasNativeInput =
    typeof customElements !== "undefined" && Boolean(customElements.get("ha-input"));
  const hasNativeTextField =
    typeof customElements !== "undefined" && Boolean(customElements.get("ha-textfield"));
  if (summarySlot) {
    if (hasNativeInput || hasNativeTextField) {
      summaryEl = document.createElement(hasNativeInput ? "ha-input" : "ha-textfield");
      summaryEl.value = draftSummary;
      if (isCreateMode) {
        summaryEl.placeholder = translateDialog("item.summary_placeholder", language);
      }
      summaryEl.disabled = !canEditFields;
      summaryEl.addEventListener("input", (ev) => {
        draftSummary = String(ev.target?.value || "");
      });
      summarySlot.appendChild(summaryEl);
    } else {
      summarySlot.innerHTML = `
        <input
          type="text"
          class="todo-fallback-input"
          id="todo-summary-fallback"
          value="${escapeHtml(draftSummary)}"
          ${isCreateMode ? `placeholder="${escapeHtml(translateDialog("item.summary_placeholder", language))}"` : ""}
          ${canEditFields ? "" : "disabled"}
        />
      `;
      summaryEl = summarySlot.querySelector("#todo-summary-fallback");
      summaryEl?.addEventListener("input", (ev) => {
        draftSummary = String(ev.target?.value || "");
      });
    }
  }

  // Mount native <ha-textarea> for description (falling back cleanly to Material-filled textarea).
  const descSlot = shadow.getElementById("todo-desc-slot");
  const hasNativeTextArea =
    typeof customElements !== "undefined" && Boolean(customElements.get("ha-textarea"));
  if (descSlot) {
    if (hasNativeTextArea) {
      const textAreaEl = document.createElement("ha-textarea");
      textAreaEl.value = draftDescription;
      textAreaEl.placeholder = translateDialog("item.description_placeholder", language);
      textAreaEl.rows = 2;
      if ("resize" in textAreaEl) {
        textAreaEl.resize = "auto";
        textAreaEl.setAttribute("resize", "auto");
      } else if ("autogrow" in textAreaEl) {
        textAreaEl.autogrow = true;
      }
      textAreaEl.disabled = !canEditFields;
      textAreaEl.addEventListener("input", (ev) => {
        draftDescription = String(ev.target?.value || "");
      });
      descSlot.appendChild(textAreaEl);
    } else {
      descSlot.innerHTML = `
        <textarea
          class="todo-fallback-textarea"
          id="todo-desc-fallback"
          placeholder="${escapeHtml(translateDialog("item.description_placeholder", language))}"
          ${canEditFields ? "" : "disabled"}
        >${escapeHtml(draftDescription)}</textarea>
      `;
      descSlot.querySelector("#todo-desc-fallback")?.addEventListener("input", (ev) => {
        draftDescription = String(ev.target?.value || "");
      });
    }
  }

  const dateTrigger = shadow.getElementById("todo-date-trigger");
  dateTrigger?.addEventListener("click", (clickEvent) => {
    clickEvent.stopPropagation();
    triggerHaptic("selection");
    if (activeDatePopover) {
      activeDatePopover.close();
      activeDatePopover = null;
      return;
    }
    activeDatePopover = openMaterialDatePickerPopover({
      hostElement: contentHost,
      mountContainer: resolvePopoverMount(),
      triggerElement: dateTrigger,
      selectedDateIso: draftDatePart,
      language,
      onSelectDate: (pickedIso) => {
        draftDatePart = pickedIso;
        updateDateDisplayInPlace();
      },
      onClose: () => {
        activeDatePopover = null;
      },
    });
  });

  shadow.getElementById("todo-date-clear-btn")?.addEventListener("click", () => {
    triggerHaptic("selection");
    draftDatePart = "";
    draftTimePart = "";
    updateDateDisplayInPlace();
  });

  shadow.getElementById("todo-time-input")?.addEventListener("input", (ev) => {
    draftTimePart = String(ev.target?.value || "").trim();
    updateDateDisplayInPlace();
  });

  shadow.querySelectorAll("[data-quick-date]").forEach((chipEl) => {
    chipEl.addEventListener("click", () => {
      triggerHaptic("selection");
      draftDatePart = chipEl.getAttribute("data-quick-date") || "";
      updateDateDisplayInPlace();
    });
  });

  const moveTrigger = shadow.getElementById("todo-move-trigger");
  const moveLabel = shadow.getElementById("todo-move-label");
  moveTrigger?.addEventListener("click", (clickEvent) => {
    clickEvent.stopPropagation();
    triggerHaptic("selection");
    if (closeDropdownFn) {
      closeDropdownFn();
      closeDropdownFn = null;
    }
    const menuItems = [
      {
        value: sourceEntityId,
        label: isCreateMode
          ? sourceListName
          : translateDialog("item.stay_in_list", language, { list: sourceListName }),
        icon: "mdi:format-list-checks",
      },
      ...otherLists.map((listEntityId) => ({
        value: listEntityId,
        label: getListFriendlyName(hass, listEntityId),
        icon: isCreateMode ? "mdi:format-list-checks" : "mdi:folder-move-outline",
      })),
    ];
    closeDropdownFn = openTopLayerDropdownMenu({
      hostElement: contentHost,
      mountContainer: resolvePopoverMount(),
      triggerElement: moveTrigger,
      items: menuItems,
      selectedValue: selectedTargetEntityId,
      align: "left",
      ariaLabel: translateDialog(isCreateMode ? "item.list_label" : "item.move_to", language),
      onSelect: (chosenEntityId) => {
        closeDropdownFn = null;
        if (!chosenEntityId) {
          return;
        }
        selectedTargetEntityId = chosenEntityId;
        if (moveLabel) {
          moveLabel.textContent = isCreateMode
            ? getListFriendlyName(hass, chosenEntityId)
            : chosenEntityId === sourceEntityId
              ? translateDialog("item.stay_in_list", language, { list: sourceListName })
              : getListFriendlyName(hass, chosenEntityId);
        }
      },
      onClose: () => {
        closeDropdownFn = null;
      },
    });
  });

  shadow.addEventListener("focusin", (focusEvent) => {
    const focusedEl = focusEvent.target;
    if (!focusedEl || typeof focusedEl.scrollIntoView !== "function") {
      return;
    }
    const tagName = String(focusedEl.tagName || "").toUpperCase();
    if (!["HA-INPUT", "HA-TEXTFIELD", "HA-TEXTAREA", "INPUT", "TEXTAREA"].includes(tagName)) {
      return;
    }
    clearPendingFocusReveal();

    // Wait for the mobile virtual keyboard animation to settle instead of fighting it
    // mid-flight with a smooth scroll, then nudge instantly only if the field is clipped.
    const revealIfClipped = () => {
      clearPendingFocusReveal();
      if (!focusedEl.isConnected) {
        return;
      }
      const rect = focusedEl.getBoundingClientRect?.();
      const footerRect = footerHost.getBoundingClientRect?.();
      const viewportHeight = window.visualViewport?.height || window.innerHeight || 0;
      const visibleBottom =
        footerRect && footerRect.top > 0
          ? Math.min(viewportHeight, footerRect.top)
          : viewportHeight;
      if (rect && (rect.bottom > visibleBottom - 8 || rect.top < 56)) {
        focusedEl.scrollIntoView({
          block: "nearest",
          behavior: "auto",
        });
      }
    };

    const viewport = window.visualViewport;
    const onViewportResize = () => {
      if (focusScrollTimer !== null) {
        window.clearTimeout(focusScrollTimer);
      }
      focusScrollTimer = window.setTimeout(revealIfClipped, 90);
    };
    const onFocusOut = () => {
      clearPendingFocusReveal();
    };

    clearPendingFocusReveal = () => {
      if (focusScrollTimer !== null) {
        window.clearTimeout(focusScrollTimer);
        focusScrollTimer = null;
      }
      viewport?.removeEventListener?.("resize", onViewportResize);
      shadow.removeEventListener("focusout", onFocusOut);
      clearPendingFocusReveal = () => {};
    };

    viewport?.addEventListener?.("resize", onViewportResize);
    shadow.addEventListener("focusout", onFocusOut, { once: true });
    focusScrollTimer = window.setTimeout(revealIfClipped, 360);
  });

  footerShadow.getElementById("todo-cancel-btn")?.addEventListener("click", () => {
    triggerHaptic("selection");
    onDismiss?.({ reason: "cancel" });
  });

  footerShadow.getElementById("todo-delete-btn")?.addEventListener("click", () => {
    if (isSubmitted) {
      return;
    }
    isSubmitted = true;
    triggerHaptic("light");
    onDismiss?.({ reason: "delete" });
    showHassToast(hostElement, translateDialog("item.deleted_toast", language), 2400);
    Promise.resolve(onDelete?.(item)).catch(() => {
      showHassToast(hostElement, translateDialog("item.save_error", language), 3000);
    });
  });

  const handleSave = () => {
    if (isSubmitted) {
      return;
    }
    const nextSummary = String(summaryEl?.value ?? draftSummary).trim();
    if (!nextSummary) {
      summaryEl?.focus?.();
      return;
    }
    isSubmitted = true;
    triggerHaptic("light");

    const combinedDue = draftDatePart
      ? supportsTime && draftTimePart
        ? `${draftDatePart}T${draftTimePart}:00`
        : draftDatePart
      : "";
    const updatedItem = {
      ...item,
      summary: nextSummary,
      due: combinedDue,
      description: draftDescription.trim(),
    };

    // Optimistic close immediately so the UI feels instant; backend call runs asynchronously.
    onDismiss?.({ reason: "save" });

    if (!isCreateMode && selectedTargetEntityId !== sourceEntityId && typeof onMove === "function") {
      showHassToast(
        hostElement,
        translateDialog("item.moved_toast", language, {
          list: getListFriendlyName(hass, selectedTargetEntityId),
        }),
        2600
      );
      Promise.resolve(onMove(updatedItem, selectedTargetEntityId)).catch(() => {
        showHassToast(hostElement, translateDialog("item.save_error", language), 3000);
      });
    } else if (typeof onSave === "function") {
      if (!isCreateMode) {
        showHassToast(hostElement, translateDialog("item.saved_toast", language), 2200);
      }
      Promise.resolve(
        onSave(updatedItem, {
          targetEntityId: selectedTargetEntityId,
          useDatetimeInput: Boolean(supportsTime && draftTimePart),
          hadDue: Boolean(item.due),
          hadDescription: Boolean(item.description),
        })
      ).catch(() => {
        showHassToast(hostElement, translateDialog("item.save_error", language), 3000);
      });
    }
  };

  footerShadow.getElementById("todo-save-btn")?.addEventListener("click", handleSave);
  summaryEl?.addEventListener("keydown", (keyEvent) => {
    if (keyEvent.key === "Enter") {
      keyEvent.preventDefault();
      handleSave();
    }
  });

  return {
    title: translateDialog(isCreateMode ? "item.create_title" : "item.edit_title", language),
    subtitle: sourceListName,
    contentHost,
    footerHost,
    summaryEl,
    isCreateMode,
    draftSummary,
    destroy,
  };
}

/**
 * Opens a native `<ha-dialog>` (matching Home Assistant's own `dialog-todo-item-editor`,
 * top-anchored full-screen on mobile `<= 450px` and centered modal on desktop) to create
 * or edit a single to-do item from the standalone `/todo` page.
 *
 * @param {Object} params - Dialog options and callbacks.
 */
export function openTodoItemDialog({
  hostElement,
  hass,
  language = "en",
  mode = "edit",
  sourceEntityId,
  item,
  targetLists = [],
  onSave,
  onMove,
  onDelete,
}) {
  if (!hass || !sourceEntityId || !item) {
    return null;
  }

  let surface = null;
  const session = createAdaptiveDialogSession({
    historyStateKey: "__mjTodoItemDialog",
    hostElementForTheme: hostElement,
    width: "medium",
    flexcontent: false,
    allowModeChange: false,
    preferDialogTag: "ha-dialog",
    onClosed: () => {
      surface?.destroy();
    },
  });

  surface = createTodoItemEditorSurface({
    hostElement,
    hass,
    language,
    mode,
    sourceEntityId,
    item,
    targetLists,
    isInline: false,
    getPopoverMountContainer: () => session.getPopoverHost() || document.body,
    onSave,
    onMove,
    onDelete,
    onDismiss: () => session.close(),
  });

  session.open({
    hass,
    title: surface.title,
    subtitle: surface.subtitle,
    dialogWidth: "medium",
    useFlexcontent: false,
    useAllowModeChange: false,
    preferredTag: "ha-dialog",
    contentNode: surface.contentHost,
    footerNode: surface.footerHost,
  });
  session.getDialogElement()?.style?.setProperty("--dialog-content-padding", "0");
  if (surface.isCreateMode && !surface.draftSummary && !window.matchMedia?.("(pointer: coarse)")?.matches) {
    window.requestAnimationFrame?.(() => {
      surface.summaryEl?.focus?.();
    });
  }
  return session;
}

/**
 * Mounts the shared to-do item editor in-place inside an existing `#todo` popup container
 * so editing a task never opens a second stacked `<ha-bottom-sheet>` on mobile.
 *
 * @param {Object} params - Inline editor options and callbacks.
 * @returns {{ destroy: Function }|null}
 */
export function mountTodoItemInlineEditor({
  containerElement,
  hostElement,
  hass,
  language = "en",
  mode = "edit",
  sourceEntityId,
  item,
  targetLists = [],
  onSave,
  onMove,
  onDelete,
  onClose,
}) {
  if (!containerElement || !hass || !sourceEntityId || !item) {
    return null;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "todo-inline-editor-shell";

  const popoverHost = document.createElement("div");
  popoverHost.setAttribute("data-mj-popover-host", "");

  let isDestroyed = false;
  const handleDismiss = (meta = { reason: "cancel" }) => {
    if (isDestroyed) {
      return;
    }
    onClose?.(meta);
  };

  const surface = createTodoItemEditorSurface({
    hostElement,
    hass,
    language,
    mode,
    sourceEntityId,
    item,
    targetLists,
    isInline: true,
    getPopoverMountContainer: () => popoverHost,
    onSave,
    onMove,
    onDelete,
    onDismiss: handleDismiss,
  });

  const headerEl = document.createElement("div");
  headerEl.className = "todo-inline-header";
  headerEl.innerHTML = `
    <button
      type="button"
      class="todo-inline-back-btn"
      id="todo-inline-back-btn"
      aria-label="${escapeHtml(translateDialog("item.back", language))}"
      title="${escapeHtml(translateDialog("item.back", language))}"
    >
      <ha-ripple></ha-ripple>
      <ha-icon icon="mdi:arrow-left"></ha-icon>
    </button>
    <div class="todo-inline-titles">
      <span class="todo-inline-subtitle">${escapeHtml(surface.subtitle)}</span>
      <span class="todo-inline-title">${escapeHtml(surface.title)}</span>
    </div>
  `;
  headerEl.querySelector("#todo-inline-back-btn")?.addEventListener("click", () => {
    triggerHaptic("selection");
    handleDismiss({ reason: "back" });
  });

  const footerWrap = document.createElement("div");
  footerWrap.className = "todo-inline-footer";
  footerWrap.appendChild(surface.footerHost);

  wrapper.appendChild(headerEl);
  wrapper.appendChild(surface.contentHost);
  wrapper.appendChild(footerWrap);
  wrapper.appendChild(popoverHost);

  containerElement.replaceChildren(wrapper);

  if (surface.isCreateMode && !surface.draftSummary && !window.matchMedia?.("(pointer: coarse)")?.matches) {
    window.requestAnimationFrame?.(() => {
      surface.summaryEl?.focus?.();
    });
  }

  return {
    destroy() {
      if (isDestroyed) {
        return;
      }
      isDestroyed = true;
      surface.destroy();
      containerElement.replaceChildren();
    },
  };
}

/**
 * Opens a native adaptive dialog to configure cross-user list access (Shared vs. Private owner)
 * and per-user visibility toggles using native `<ha-switch>` and a header `Done` button.
 *
 * @param {Object} params - Dialog options and callbacks.
 */
export function openTodoManageListsDialog({
  hostElement,
  hass,
  language = "en",
  allTodoIds = [],
  todoOptions = {},
  hiddenListIds = [],
  onToggleHidden,
  onAccessChanged,
}) {
  if (!hass) {
    return null;
  }

  const isAdmin = hass.user?.is_admin === true;
  const ownerCandidates = discoverTodoOwnerCandidates(hass);
  const localHiddenSet = new Set(Array.isArray(hiddenListIds) ? hiddenListIds : []);
  let closeDropdownFn = null;
  let busyEntityId = "";

  const contentHost = document.createElement("div");
  const shadow = contentHost.attachShadow({ mode: "open" });

  const session = createAdaptiveDialogSession({
    historyStateKey: "__mjTodoManageListsDialog",
    hostElementForTheme: hostElement,
    width: "medium",
    flexcontent: false,
    allowModeChange: false,
    onClosed: () => {
      if (closeDropdownFn) {
        closeDropdownFn();
        closeDropdownFn = null;
      }
    },
  });

  const headerActionsNode = document.createElement("div");
  headerActionsNode.setAttribute("slot", "headerActionItems");
  headerActionsNode.style.cssText = "display:flex;align-items:center;gap:4px;";
  const headerDoneBtn = document.createElement("button");
  headerDoneBtn.type = "button";
  headerDoneBtn.textContent = translateDialog("manage.done", language);
  headerDoneBtn.style.cssText = `
    position:relative;display:inline-flex;align-items:center;justify-content:center;
    height:34px;padding:0 14px;border-radius:999px;border:none;
    background:rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
    color:var(--primary-color, #03a9f4);font-family:${HA_FONT_FAMILY};
    font-size:13.5px;font-weight:600;cursor:pointer;overflow:hidden;
  `;
  const headerRipple = document.createElement("ha-ripple");
  headerDoneBtn.appendChild(headerRipple);
  headerDoneBtn.addEventListener("click", () => {
    triggerHaptic("selection");
    session.close();
  });
  headerActionsNode.appendChild(headerDoneBtn);

  const renderBody = () => {
    const rowsHtml =
      allTodoIds.length === 0
        ? `<div class="todo-dlg-hint">${escapeHtml(translateDialog("manage.no_lists", language))}</div>`
        : allTodoIds
            .map((entityId) => {
              const listName = getListFriendlyName(hass, entityId);
              const rawCount = Number(hass.states?.[entityId]?.state);
              const countLabel = Number.isFinite(rawCount)
                ? translateDialog(
                    rawCount === 1 ? "manage.active_count_one" : "manage.active_count_other",
                    language,
                    { count: Math.round(rawCount) }
                  )
                : "";
              const access = resolveTodoListAccess(hass, entityId, todoOptions);
              const isPrivate = access.scope === "private";
              const ownerNames = isPrivate
                ? resolveTodoListOwnerNames(hass, entityId, todoOptions)
                : [];
              const accessLabel = isPrivate
                ? translateDialog("manage.access_private_only", language, {
                    names: ownerNames.join(", ") || translateDialog("manage.private_badge", language),
                  })
                : translateDialog("manage.access_shared", language);
              const isHiddenForMe = localHiddenSet.has(entityId);
              const metaParts = [countLabel];
              if (!isAdmin) {
                metaParts.push(accessLabel);
              }
              if (isHiddenForMe) {
                metaParts.push(translateDialog("manage.hidden_for_me", language));
              }

              let accessControlHtml = "";
              if (isAdmin) {
                if (access.source === "yaml") {
                  accessControlHtml = `<span class="todo-yaml-tag" title="${escapeHtml(translateDialog("manage.access_yaml", language))}">YAML</span>`;
                } else {
                  accessControlHtml = `
                    <button
                      type="button"
                      class="todo-scope-pill ${isPrivate ? "is-private" : ""}"
                      data-scope-entity="${escapeHtml(entityId)}"
                      aria-haspopup="listbox"
                      aria-expanded="false"
                      ${busyEntityId === entityId ? "disabled" : ""}
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${isPrivate ? "mdi:account-lock-outline" : "mdi:account-group-outline"}"></ha-icon>
                      <span class="mj-dropdown-label">${escapeHtml(accessLabel)}</span>
                      <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
                    </button>
                  `;
                }
              }

              return `
                <div class="manage-list-row ${isHiddenForMe ? "is-hidden-self" : ""}">
                  <div class="manage-list-main">
                    <span class="manage-list-icon ${isPrivate ? "is-private" : ""}">
                      <ha-icon icon="${isPrivate ? "mdi:account-lock-outline" : "mdi:format-list-checks"}"></ha-icon>
                    </span>
                    <div class="manage-list-text">
                      <span class="manage-list-name">${escapeHtml(listName)}</span>
                      <span class="manage-list-meta">${escapeHtml(metaParts.filter(Boolean).join(" · "))}</span>
                    </div>
                  </div>
                  <div class="manage-list-controls">
                    ${accessControlHtml}
                    <ha-switch
                      data-toggle-vis="${escapeHtml(entityId)}"
                      aria-label="${escapeHtml(`${listName}: ${translateDialog("manage.show_for_me", language)}`)}"
                      ${isHiddenForMe ? "" : "checked"}
                    ></ha-switch>
                  </div>
                </div>
              `;
            })
            .join("");

    shadow.innerHTML = `
      <style>${getSharedDialogStyles()}</style>
      <div class="todo-dlg-root">
        <div class="todo-dlg-hint">${escapeHtml(
          translateDialog(isAdmin ? "manage.subtitle" : "manage.subtitle_user", language)
        )}</div>
        <div class="manage-list-group">${rowsHtml}</div>
      </div>
    `;

    shadow.querySelectorAll("ha-switch[data-toggle-vis]").forEach((switchEl) => {
      switchEl.addEventListener("change", () => {
        const entityId = switchEl.getAttribute("data-toggle-vis");
        if (!entityId) {
          return;
        }
        triggerHaptic("selection");
        const isNowVisible = Boolean(switchEl.checked);
        if (isNowVisible) {
          localHiddenSet.delete(entityId);
        } else {
          localHiddenSet.add(entityId);
        }
        onToggleHidden?.(Array.from(localHiddenSet));
        const rowEl = switchEl.closest(".manage-list-row");
        rowEl?.classList.toggle("is-hidden-self", !isNowVisible);
      });
    });

    shadow.querySelectorAll("[data-scope-entity]").forEach((triggerEl) => {
      triggerEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const entityId = triggerEl.getAttribute("data-scope-entity");
        if (!entityId || busyEntityId) {
          return;
        }
        triggerHaptic("selection");
        if (closeDropdownFn) {
          closeDropdownFn();
          closeDropdownFn = null;
        }
        const currentAccess = resolveTodoListAccess(hass, entityId, todoOptions);
        const selectedValue =
          currentAccess.scope === "private" && currentAccess.ownerLabelIds[0]
            ? currentAccess.ownerLabelIds[0]
            : "__shared__";

        const menuItems = [
          {
            value: "__shared__",
            label: translateDialog("manage.access_everyone", language),
            icon: "mdi:account-group-outline",
          },
          ...ownerCandidates.map((candidate) => ({
            value: candidate.labelId,
            label: translateDialog("manage.access_private_only", language, {
              names: candidate.name,
            }),
            icon: "mdi:account-lock-outline",
          })),
        ];

        closeDropdownFn = openTopLayerDropdownMenu({
          hostElement: contentHost,
          mountContainer: session.getPopoverHost(),
          triggerElement: triggerEl,
          items: menuItems,
          selectedValue,
          align: "right",
          ariaLabel: translateDialog("manage.owner_picker_label", language),
          onSelect: async (chosenValue) => {
            closeDropdownFn = null;
            if (!chosenValue || chosenValue === selectedValue) {
              return;
            }
            busyEntityId = entityId;
            renderBody();
            try {
              const selectedOwners =
                chosenValue === "__shared__"
                  ? []
                  : ownerCandidates.filter((candidate) => candidate.labelId === chosenValue);
              await setTodoListOwnerLabels(hass, entityId, selectedOwners);
              showHassToast(
                hostElement,
                translateDialog("manage.access_saved", language, {
                  list: getListFriendlyName(hass, entityId),
                }),
                2400
              );
              onAccessChanged?.();
            } catch {
              showHassToast(hostElement, translateDialog("manage.access_error", language), 3000);
            } finally {
              busyEntityId = "";
              renderBody();
            }
          },
          onClose: () => {
            closeDropdownFn = null;
          },
        });
      });
    });
  };

  renderBody();
  session.open({
    hass,
    title: translateDialog("manage.title", language),
    dialogWidth: "medium",
    useFlexcontent: false,
    useAllowModeChange: false,
    contentNode: contentHost,
    headerActionsNode,
  });
  session.getDialogElement()?.style?.setProperty("--dialog-content-padding", "0");
  return session;
}
