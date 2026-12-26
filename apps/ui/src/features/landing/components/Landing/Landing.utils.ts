import {
  LANDING_COPY,
  LANDING_CREED,
  LANDING_STEPS
} from "@/features/landing/components/Landing/Landing.constants";
import type {
  ICreedItemView,
  ILandingStepView
} from "@/features/landing/components/Landing/Landing.types";

/** Step cards are numbered from one, and each has its own picture. */
export function buildSteps(): ILandingStepView[] {
  return LANDING_STEPS.map((step, index) => {
    const number = index + 1;

    return {
      key: step.title,
      art: `/step-${encodeURIComponent(String(number))}.jpg`,
      label: `${LANDING_COPY.stepLabel} ${String(number)}`,
      title: step.title,
      text: step.text
    };
  });
}

export function buildCreed(): ICreedItemView[] {
  return LANDING_CREED.map((item) => ({
    key: item.title,
    icon: item.icon,
    title: item.title,
    text: item.text
  }));
}

/**
 * The button starts Discord's own sign-in when a development server has no sample users to pick from.
 * Otherwise it opens the sign-in page in between.
 */
export function isDirectSignIn(devUserCount: number | undefined): boolean {
  return devUserCount === 0;
}
