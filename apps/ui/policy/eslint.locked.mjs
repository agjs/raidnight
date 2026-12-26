import { lockConfig } from "@boring-stack-pkg/eslint-config-locked";

import remainder from "../eslint.remainder.config.mjs";

// The locked baseline: the web app's ESLint rules, as they must stay. `eslint-locked verify` compares the repo's
// config with this one file by file, so a rule cannot be switched off or made easier without CI noticing.
export default lockConfig(remainder);
