export const COPY = {
  title: "My cart",
  review: "Review cart",
  back: "Continue browsing",
  choose: "Choose a crafter",
  crafter: "Crafter",
  materials: "Materials",
  combined: "All materials needed",
  unknown: "The materials for this recipe are unknown.",
  partial:
    "Some recipes have no materials listed. These totals are incomplete.",
  empty: "Your cart is empty. Use the cart icon beside a recipe to add it.",
  orders: "Orders",
  heading: "Crafting orders",
  incoming: "To craft",
  outgoing: "Requested",
  archived: "Archived",
  emptyOrders: {
    incoming: "You have no active orders to craft.",
    outgoing: "You have no active requests.",
    archived: "Completed and declined orders will appear here."
  },
  history: "Completed and declined orders you requested or received.",
  notice:
    "Each crafter will get a request in Orders and a Discord notification if enabled.",
  loading: "Loading orders…",
  unavailable: "Couldn’t load your orders.",
  place: "Place orders",
  sending: "Placing orders…",
  missing: "Choose a crafter for each item.",
  accept: "Accept",
  decline: "Decline",
  complete: "Mark complete",
  status: {
    pending: "Pending",
    accepted: "Accepted",
    declined: "Declined",
    completed: "Completed"
  },
  temporary: "This draft won’t be saved if you leave.",
  remove: "Remove"
} as const;

export const MAX_QUANTITY = 999;
