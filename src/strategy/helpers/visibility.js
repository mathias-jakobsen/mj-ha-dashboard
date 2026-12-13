/**
 * Reusable native Home Assistant visibility condition builders (state, numeric_state, or, and, screen, template).
 */

/**
 * Builds a native state equality condition.
 *
 * @param {string} entityId - Target entity ID.
 * @param {string} expectedState - Required state string.
 * @returns {Object} Native visibility condition object.
 */
export function stateCondition(entityId, expectedState) {
  return {
    condition: "state",
    entity: entityId,
    state: expectedState,
  };
}

/**
 * Builds a native state inequality condition.
 *
 * @param {string} entityId - Target entity ID.
 * @param {string} excludedState - State string that must NOT match.
 * @returns {Object} Native visibility condition object.
 */
export function stateNotCondition(entityId, excludedState) {
  return {
    condition: "state",
    entity: entityId,
    state_not: excludedState,
  };
}

/**
 * Builds a native numeric_state condition.
 *
 * @param {string} entityId - Target entity ID.
 * @param {Object} bounds - Optional above and/or below thresholds.
 * @returns {Object} Native numeric_state visibility condition.
 */
export function numericCondition(entityId, bounds = {}) {
  const conditionConfig = {
    condition: "numeric_state",
    entity: entityId,
  };
  if (bounds.above !== undefined) {
    conditionConfig.above = bounds.above;
  }
  if (bounds.below !== undefined) {
    conditionConfig.below = bounds.below;
  }
  return conditionConfig;
}

/**
 * Builds a native Jinja2 template visibility condition.
 *
 * @param {string} valueTemplate - Jinja2 template evaluating to boolean true/false.
 * @returns {Object} Native template visibility condition.
 */
export function templateCondition(valueTemplate) {
  return {
    condition: "template",
    value_template: valueTemplate,
  };
}

/**
 * Combines conditions with a native logical OR block.
 *
 * @param {Array<Object>} conditions - Child condition objects.
 * @returns {Object} Native OR visibility condition.
 */
export function orCondition(conditions) {
  return {
    condition: "or",
    conditions,
  };
}

/**
 * Combines conditions with a native logical AND block.
 *
 * @param {Array<Object>} conditions - Child condition objects.
 * @returns {Object} Native AND visibility condition.
 */
export function andCondition(conditions) {
  return {
    condition: "and",
    conditions,
  };
}

/**
 * Builds a native responsive media_query visibility condition.
 *
 * @param {string} mediaQuery - CSS media query string.
 * @returns {Object} Native screen visibility condition.
 */
export function screenCondition(mediaQuery) {
  return {
    condition: "screen",
    media_query: mediaQuery,
  };
}

/**
 * Builds visibility rules ensuring an entity is neither unavailable nor unknown.
 *
 * @param {string} entityId - Target entity ID.
 * @returns {Array<Object>} Visibility condition list.
 */
export function availableEntityVisibility(entityId) {
  return [
    stateNotCondition(entityId, "unavailable"),
    stateNotCondition(entityId, "unknown"),
  ];
}

/**
 * Builds a visibility condition matching when ANY of the given entities is in ANY of the active states.
 *
 * @param {Array<string>} entityIds - Entities to monitor.
 * @param {Array<string>} [activeStates=["on"]] - States considered active.
 * @returns {Array<Object>} Visibility condition array (empty if entityIds is empty).
 */
export function anyEntityActiveVisibility(entityIds, activeStates = ["on"]) {
  if (!Array.isArray(entityIds) || entityIds.length === 0) {
    return [];
  }

  const branchConditions = [];
  for (const entityId of entityIds) {
    for (const activeState of activeStates) {
      branchConditions.push(stateCondition(entityId, activeState));
    }
  }

  if (branchConditions.length === 1) {
    return branchConditions;
  }

  return [orCondition(branchConditions)];
}
