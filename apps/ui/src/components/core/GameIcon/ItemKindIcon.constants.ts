export const KIND_PATHS = {
  weapon: ["M5 19 19 5", "M14 5h5v5", "M4 14l4 4", "M3 17l4 4"],
  armour: ["M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"],
  trinket: ["M12 3 20 12 12 21 4 12z", "M4 12h16"],
  consumable: [
    "M10 3h4",
    "M10 3v4l-4 5v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-7l-4-5V3"
  ],
  recipe: ["M6 4h10a2 2 0 0 1 2 2v12H8a2 2 0 0 1-2-2z", "M9 8h5", "M9 11h5"],
  unknown: ["M4 4h16v16H4z", "M12 9v.01", "M12 12v3"]
} as const;
