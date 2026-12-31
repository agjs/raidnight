import type { craftOrders } from "../../clients/postgres/schema";

export interface ICart {
  batchId: string;
  items: {
    makerId: string;
    recipe: string;
    profession: string;
    quantity: number;
  }[];
}
export type Order = typeof craftOrders.$inferSelect;
export type Decision = Exclude<Order["status"], "pending">;
