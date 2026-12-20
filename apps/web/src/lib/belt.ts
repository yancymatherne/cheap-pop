import { titleHistory } from "@cheap-pop/stats";
import { oncePerLoad } from "./facts";

/** Every reign, oldest first, worked out once per data load (ADR-008). */
export const reigns = oncePerLoad(titleHistory);
