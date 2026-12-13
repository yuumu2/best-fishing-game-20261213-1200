import { DAY } from '../config.js';
import { ORDERS } from '../data/orders.js';

export function isMarketOpen(spot, time) {
  return spot === 'pier' && time >= DAY.start && time < DAY.end &&
    Math.floor((time - DAY.start) / DAY.bellInterval) % 2 === 0;
}

export function sellCooler(ledger, time) {
  const rows = ledger.cooler.splice(0);
  const counts = new Map();
  for (const { fish } of rows) counts.set(fish.id, (counts.get(fish.id) ?? 0) + 1);
  const orders = ORDERS.filter(order => !ledger.orders.has(order.id) &&
    (counts.get(order.species) ?? 0) >= order.quantity);
  const subtotal = rows.reduce((total, row) => total + row.value, 0);
  const bonus = orders.reduce((total, order) => total + order.reward, 0);
  const sale = { time, rows, orders, subtotal, bonus, gross: subtotal + bonus, purseBefore: ledger.purse };
  for (const order of orders) ledger.orders.add(order.id);
  ledger.orderIncome += bonus;
  ledger.purse += sale.gross;
  ledger.sales.push(sale);
  return sale;
}
