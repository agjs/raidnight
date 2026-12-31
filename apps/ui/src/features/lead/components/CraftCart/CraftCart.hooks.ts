import { useContext, useEffect, useMemo, useRef, useState } from "react";

import { useMyCharacters, useSession } from "@/lib/session/Session.queries";

import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";

import { linkOf } from "@/features/lead/components/CraftMakers/CraftMakers.utils";

import { COPY, MAX_QUANTITY } from "./CraftCart.constants";
import { CartContext } from "./CraftCart.context";
import {
  readCart,
  readOrders,
  writeCart,
  writeOrders
} from "./CraftCart.memory";
import type {
  ICartEntry,
  ICartItemProps,
  ICartProps,
  ICartScope,
  ICraftOrder,
  ILineProps,
  TOrderStatus
} from "./CraftCart.types";
import {
  catalogueOf,
  linesOf,
  ordersFor,
  recipeFor,
  respondTo,
  totalsOf,
  updateEntries
} from "./CraftCart.utils";

export function useCartScope() {
  const { data: session } = useSession();
  const { data: characters } = useMyCharacters();
  const playing = characters?.find((character) => character.playingHere);
  const community = session?.community;

  if (!playing || !community || !characters) {
    return null;
  }

  return {
    scope: `raidnight.cart.${community.slug}.${playing.id}`,
    ordersKey: `raidnight.orders.${community.slug}`,
    customer: { id: playing.id, firstName: playing.firstName },
    own: characters.map((character) => character.id)
  };
}

export function useCart({
  guide,
  scope,
  own,
  ordersKey,
  customer
}: ICartProps & ICartScope) {
  const [entries, setEntries] = useState(() => readCart(scope));
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const catalogue = useMemo(() => catalogueOf(guide, own), [guide, own]);
  const lines = linesOf(entries, catalogue);
  const orders = useOrders({ guide, own, ordersKey, customer });
  const total = lines.reduce((sum, line) => sum + line.quantity, 0);

  const change = (entry: ICartEntry) => {
    const next = updateEntries(
      lines.map(({ key, quantity, makerId }) => ({ key, quantity, makerId })),
      entry
    );

    setEntries(next);
    setSaved(writeCart(scope, next));

    if (next.length === 0) {
      setOpen(false);
    }
  };

  const actionFor = (item: ICartItemProps) => {
    const recipe = recipeFor(catalogue, item);

    if (!recipe) {
      return null;
    }

    const current = lines.find((line) => line.key === recipe.key);
    const count = current?.quantity ?? 0;

    return {
      count,
      add: () => {
        change({
          key: recipe.key,
          quantity: count + 1,
          makerId: current?.makerId ?? null
        });
      }
    };
  };

  return {
    actionFor,
    change,
    lines,
    open,
    orders,
    missing: lines.some((line) => line.makerId === null),
    place: () => {
      if (!orders.place(lines)) {
        return;
      }

      setEntries([]);
      setSaved(writeCart(scope, []));
      setOpen(false);
    },
    note: saved ? COPY.demo : COPY.temporary,
    count: `${String(total)} ${total === 1 ? "item" : "items"}`,
    materials: totalsOf(lines),
    incomplete: lines.some((line) => line.materials.length === 0),
    review: () => {
      setOpen(true);
    },
    close: () => {
      setOpen(false);
    }
  };
}

export function useAddToCart(item: ICartItemProps) {
  const action = useContext(CartContext)?.(item);

  if (!action) {
    return null;
  }

  const { count, add } = action;

  return {
    add,
    count,
    disabled: count >= MAX_QUANTITY,
    label: `Add ${item.name} to cart`,
    hint: count === 0 ? "Add to cart" : `${String(count)} in cart`
  };
}

export function useCartLine({ line, change }: ILineProps) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const inside = useMemo(() => [box], []);

  const close = () => {
    setOpen(false);
  };

  useDismissOnOutside(open, close, inside, "pointerdown");
  const { item, quantity, key, makerId, batches } = line;
  const { name, makes } = item.recipe;
  const options = item.makers.map((maker) => ({
    key: maker.characterId,
    name: linkOf(maker).name,
    selected: maker.characterId === makerId,
    choose: () => {
      change({ key, quantity, makerId: maker.characterId });
      close();
      box.current?.querySelector("button")?.focus();
    }
  }));
  const selected =
    options.find((option) => option.selected)?.name ?? COPY.choose;

  const adjust = (next: number) => () => {
    change({ key, quantity: next, makerId });
  };

  return {
    box,
    open,
    selected,
    options,
    toggle: () => {
      setOpen((value) => !value);
    },
    label: `Crafter for ${name}: ${selected}`,
    fewer: `Decrease quantity of ${name}`,
    more: `Increase quantity of ${name}`,
    removeLabel: `Remove ${name} from cart`,
    decrease: adjust(quantity - 1),
    increase: adjust(quantity + 1),
    remove: adjust(0),
    atLimit: quantity >= MAX_QUANTITY,
    batches:
      makes !== null && makes > 1
        ? `${String(batches)} × ${String(makes)} per craft`
        : null
  };
}

function useOrders({
  guide,
  own,
  ordersKey,
  customer
}: Pick<ICartProps, "guide"> & Omit<ICartScope, "scope">) {
  const [orders, setOrders] = useState(() => readOrders(ordersKey));
  const [tab, setTab] = useState<"incoming" | "outgoing" | null>(null);
  const [failed, setFailed] = useState(false);
  const catalogue = useMemo(() => catalogueOf(guide, []), [guide]);

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === ordersKey || event.key === null) {
        setOrders(readOrders(ordersKey));
      }
    };

    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
    };
  }, [ordersKey]);

  const save = (next: ICraftOrder[]) => {
    const success = writeOrders(ordersKey, next);

    setFailed(!success);

    if (success) {
      setOrders(next);
    }

    return success;
  };

  const respond = (id: string, status: TOrderStatus) => () => {
    save(respondTo(readOrders(ordersKey), own, id, status));
  };

  const incoming = orders.filter((order) => own.includes(order.makerId));
  const pending = incoming.filter((order) => order.status === "pending").length;
  const sent = orders.filter((order) => order.customer.id === customer.id);
  const rows = (tab === "incoming" ? incoming : sent).map((order) => {
    const [line] = linesOf([order], catalogue);
    const maker = line?.item.makers.find(
      (entry) => entry.characterId === order.makerId
    );
    const name = maker ? linkOf(maker).name : null;

    return {
      id: order.id,
      title: `${String(order.quantity)} × ${line?.item.recipe.name ?? order.key}`,
      detail:
        tab === "incoming"
          ? `For ${order.customer.firstName}${name !== null ? ` · ${name}` : ""}`
          : (name ?? "Crafter unavailable"),
      line,
      status: COPY.status[order.status],
      pending: tab === "incoming" && order.status === "pending",
      accepted: tab === "incoming" && order.status === "accepted",
      available: Boolean(maker),
      accept: respond(order.id, "accepted"),
      decline: respond(order.id, "declined"),
      complete: respond(order.id, "completed")
    };
  });

  return {
    rows,
    tab,
    failed,
    label: pending > 0 ? `${COPY.orders} (${String(pending)})` : COPY.orders,
    incoming: () => {
      setTab("incoming");
    },
    outgoing: () => {
      setTab("outgoing");
    },
    close: () => {
      setTab(null);
      setFailed(false);
    },
    place: (lines: ICartEntry[]) => {
      const next = ordersFor(lines, customer, crypto.randomUUID());

      if (next.length === 0 || !save([...next, ...readOrders(ordersKey)])) {
        return false;
      }

      setTab("outgoing");

      return true;
    }
  };
}
