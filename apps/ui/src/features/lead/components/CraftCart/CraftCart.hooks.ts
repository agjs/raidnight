import { useContext, useMemo, useRef, useState } from "react";

import { useMyCharacters, useSession } from "@/lib/session/Session.queries";

import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";

import { useOrderMutations } from "@/features/lead/Lead.orders.mutations";
import { useCraftOrders } from "@/features/lead/Lead.orders.queries";
import { linkOf } from "@/features/lead/components/CraftMakers/CraftMakers.utils";

import { COPY, MAX_QUANTITY } from "./CraftCart.constants";
import { CartContext } from "./CraftCart.context";
import { readCart, writeCart } from "./CraftCart.memory";
import type {
  ICartEntry,
  ICartItemProps,
  ICartProps,
  ICartScope,
  ILineProps,
  TDecision,
  TOrderTab
} from "./CraftCart.types";
import {
  catalogueOf,
  linesOf,
  orderCart,
  orderTab,
  recipeFor,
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
    own: characters.map((character) => character.id)
  };
}

export function useCart({ guide, scope, own }: ICartProps & ICartScope) {
  const [entries, setEntries] = useState(() => readCart(scope));
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const catalogue = useMemo(() => catalogueOf(guide, own), [guide, own]);
  const lines = linesOf(entries, catalogue);
  const orders = useOrders(scope);
  const batch = useRef<string | null>(null);
  const total = lines.reduce((sum, line) => sum + line.quantity, 0);

  const change = (entry: ICartEntry) => {
    if (orders.placing) {
      return;
    }

    batch.current = null;
    orders.reset();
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
    missing: orders.placing || lines.some((line) => line.makerId === null),
    needsMaker: lines.some((line) => line.makerId === null),
    place: () => {
      batch.current ??= crypto.randomUUID();
      const body = orderCart(lines, batch.current);

      if (!body || orders.placing) {
        return;
      }

      orders.place(body, {
        onSuccess: () => {
          batch.current = null;
          setEntries([]);
          setSaved(writeCart(scope, []));
          setOpen(false);
          orders.outgoing();
        }
      });
    },
    note: saved ? COPY.notice : COPY.temporary,
    count: `${String(total)} ${total === 1 ? "item" : "items"}`,
    materials: totalsOf(lines),
    incomplete: lines.some((line) => line.materials.length === 0),
    review: () => {
      setOpen(true);
    },
    close: () => {
      if (!orders.placing) {
        setOpen(false);
      }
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

function useOrders(scope: string) {
  const [tab, setTab] = useState<TOrderTab | null>(null);
  const query = useCraftOrders(scope);
  const { place, decide } = useOrderMutations(scope);

  const respond = (id: string, status: TDecision) => () => {
    decide.mutate({ id, status });
  };

  const orders = query.data ?? [];
  const pending = orders.filter(
    (order) => order.incoming && order.status === "pending"
  ).length;
  const rows = orders
    .filter((order) => orderTab(order.status, order.incoming) === tab)
    .map((order) => ({
      id: order.id,
      title: `${String(order.quantity)} × ${order.recipe}`,
      detail: order.incoming
        ? `For ${order.customer} · ${order.crafter}`
        : `Requested from ${order.crafter}`,
      icon: order.icon,
      craft: order.profession,
      materials: order.materials,
      status: COPY.status[order.status],
      pending: order.incoming && order.status === "pending",
      accepted: order.incoming && order.status === "accepted",
      accept: respond(order.id, "accepted"),
      decline: respond(order.id, "declined"),
      complete: respond(order.id, "completed")
    }));
  const empty = COPY.emptyOrders[tab ?? "incoming"];
  const message = query.isError ? COPY.unavailable : empty;

  return {
    rows,
    tab,
    empty: query.isPending ? COPY.loading : message,
    note: tab === "archived" ? COPY.history : COPY.notice,
    error: decide.error?.message,
    busy: decide.isPending,
    place: place.mutate,
    reset: place.reset,
    placing: place.isPending,
    failure: place.error?.message,
    label: pending > 0 ? `${COPY.orders} (${String(pending)})` : COPY.orders,
    incoming: () => {
      setTab("incoming");
    },
    outgoing: () => {
      setTab("outgoing");
    },
    archived: () => {
      setTab("archived");
    },
    close: () => {
      setTab(null);
      decide.reset();
    }
  };
}
