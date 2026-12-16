/** Italian interface text. Terms come from CONTEXT.md's `_IT_:` lines. */
import type { Messages } from "../en";
import { common } from "./common";
import { topbar } from "./topbar";
import { actionBar } from "./action-bar";
import { domain } from "./domain";
import { canvas } from "./canvas";
import { repair } from "./repair";
import { inspector } from "./inspector";
import { config } from "./config";
import { fileIo } from "./file-io";
import { importers } from "./importers";
import { auth } from "./auth";
import { onboarding } from "./onboarding";
import { help } from "./help";
import { scorecard } from "./scorecard";
import { analysis } from "./analysis";
import { temporal } from "./temporal";
import { rules } from "./rules";
import { modelText } from "./model-text";
import { expectations } from "./expectations";
import { agent } from "./agent";

export const it: Messages = {
  common,
  topbar,
  actionBar,
  domain,
  canvas,
  repair,
  inspector,
  config,
  fileIo,
  importers,
  auth,
  onboarding,
  help,
  scorecard,
  analysis,
  temporal,
  rules,
  modelText,
  expectations,
  agent,
};
