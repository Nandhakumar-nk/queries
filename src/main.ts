import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getPendingOrders } from "./queries/order_queries";
import { sendSlackAlert } from "./slack";

const STALE_ORDER_THRESHOLD_DAYS = 3;
const ORDER_ALERTS_CHANNEL = "#order-alerts";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db);

  const staleOrders = await getPendingOrders(db, STALE_ORDER_THRESHOLD_DAYS);

  if (staleOrders.length === 0) {
    return;
  }

  const lines = staleOrders.map(
    (order) =>
      `• *${order.order_number}* — ${order.customer_name}, ${
        order.phone ?? "no phone on file"
      } (pending ${Math.floor(order.days_pending)} days)`,
  );

  const text = `:warning: ${staleOrders.length} order(s) pending more than ${STALE_ORDER_THRESHOLD_DAYS} days:\n${lines.join(
    "\n",
  )}`;

  await sendSlackAlert(ORDER_ALERTS_CHANNEL, text);
}

main();
