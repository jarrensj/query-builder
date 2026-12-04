import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // TODO: the forms and ToolSwitcher set state in effects to restore the saved handle, the active tab and
      // the current month after hydration, and MonthlyTweetForm clears its link from one. Move those out of
      // effects and turn this rule back on.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
