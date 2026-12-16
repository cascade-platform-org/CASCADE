/** Start-a-project window, the tour card, and the first-run prompt. */
export const onboarding = {
  title: "Start a project",
  subtitle: "Create a new one, follow a walkthrough, or open an existing file.",
  close: "Close",
  loadFileFailed: "Could not load file — make sure it is a valid CASCADE project or bundle JSON.",
  loadSampleFailed: (label: string) => `Could not load sample "${label}".`,
  newProject: "New project",
  projectName: "Project name",
  namePlaceholder: "Project name — e.g. Palmanova Infrastructure",
  createTitle: "Create the project",
  nameFirst: "Name the project first",
  create: "Create",
  projectDescription: "Project description",
  descriptionPlaceholder: "What this project covers…",
  removeDescription: "Remove description",
  addDescription: "Add a description",
  tutorials: "Platform Tutorials",
  openExisting: "Open an existing project",
  dropFile: "Drop a project file, or",
  browse: "browse",
  dropHint: "A .json project or bundle — opens straight away.",
  orExample: "or start from a worked example",
  loadingSuffix: " — loading…",
  // Tour card
  endTour: "End tour",
  stepOf: (i: number, n: number) => `${i} of ${n}`,
  back: "Back",
  next: "Next",
  done: "Done",
  // First-run prompt
  newHere: "New here?",
  promptBody:
    "A one-minute tour breaks a small example network and follows the failure through it. It loads that example, replacing what is open.",
  loading: "Loading…",
  takeTour: "Take the tour",
  notNow: "Not now",
  dismiss: "Dismiss",
  // Tour names, as the Help window and the wizard list them
  tours: {
    "first-run": { label: "Guided tour", blurb: "the core loop, on a worked example." },
    "build-model": { label: "Build a model", blurb: "build one that cascades, on a new empty canvas." },
    customize: {
      label: "Customize the Propagation",
      blurb: "change one declaration at a time, and re-propagate to read what it did.",
    },
    platform: {
      label: "Analyse and decide",
      blurb: "causality, time, the Scorecard, the Analysis Module and repair ranking.",
    },
  } as Record<string, { label: string; blurb: string }>,
  opensSample: "Open the tour's example network? The project you have open is discarded.",
  opensEmpty: "Start the walkthrough on a new empty canvas? The project you have open is discarded.",
};
