import { PHONE_QUERY } from "@/lib/screen/phone.constants";

function phoneMedia(): MediaQueryList | null {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return null;
  }

  return window.matchMedia(PHONE_QUERY);
}

/** Calls back whenever the screen crosses the phone width; returns what stops it. */
export function onPhoneChange(onChange: () => void): () => void {
  const media = phoneMedia();

  if (media === null) {
    return () => undefined;
  }

  media.addEventListener("change", onChange);

  return () => {
    media.removeEventListener("change", onChange);
  };
}

/** True while the screen is as narrow as a phone; false where the width cannot be read. */
export function isPhoneNow(): boolean {
  return phoneMedia()?.matches ?? false;
}

/** Off the browser nothing is a phone: the page is laid out wide until the screen says otherwise. */
export function isPhoneOnServer(): boolean {
  return false;
}
