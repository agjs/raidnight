import { createContext } from "react";

import type { ICartAction, ICartItemProps } from "./CraftCart.types";

export const CartContext = createContext<
  ((item: ICartItemProps) => ICartAction | null) | null
>(null);
