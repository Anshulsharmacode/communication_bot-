import { createMachine, interpret } from "xstate";

export function buildAndRunCallFlow(config) {
  const safeConfig = sanitizeConfig(config);
  const machine = createMachine(safeConfig);

  const service = interpret(machine)
    .onTransition((state) => console.log("➡️ State:", state.value))
    .start();

  service.send("NEXT");
  service.send("YES");
  service.send("INFO_PROVIDED");
  service.send("CONFIRM");
  service.send("END_CALL");
}

function sanitizeConfig(config) {
  const states = Object.keys(config.states || {});
  const newStates = { ...config.states };

  // Collect all transition targets
  const allTargets = new Set();
  for (const state of states) {
    const on = newStates[state]?.on;
    if (on) {
      Object.values(on).forEach((target) => allTargets.add(target));
    }
  }

  // Add missing states as safe 'final' placeholders
  allTargets.forEach((target) => {
    if (!newStates[target]) {
      console.warn(
        `⚠️  Missing state "${target}" — adding fallback 'final' state.`
      );
      newStates[target] = { type: "final" };
    }
  });

  return { ...config, states: newStates };
}
