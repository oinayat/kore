import {
  BarbellIcon,
  FlameIcon,
  FootprintsIcon,
  RepeatIcon,
  ShieldCheckIcon,
  TimerIcon,
} from "@phosphor-icons/react/ssr";
import type { ComponentType } from "react";

/** Maps an outcome icon select value to its Phosphor icon. */
export const OUTCOME_ICONS: Record<
  string,
  ComponentType<{ className?: string }>
> = {
  dumbbell: BarbellIcon,
  flame: FlameIcon,
  footprints: FootprintsIcon,
  shieldCheck: ShieldCheckIcon,
  repeat: RepeatIcon,
  timer: TimerIcon,
};

export const DEFAULT_OUTCOME_ICON = BarbellIcon;
