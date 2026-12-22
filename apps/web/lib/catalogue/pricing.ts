import type { DeliveryOption, OptionGroup, Product } from './types';

export const VAT_RATE = 0.2;
export const ARTWORK_CUTOFF_HOUR = 10;
export const ARTWORK_CUTOFF_MINUTE = 30;

/** Selected choice id for each option group. */
export type Selection = Record<string, string>;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function defaultSelection(options: OptionGroup[]): Selection {
  return Object.fromEntries(options.map((g) => [g.id, g.defaultId ?? g.choices[0]?.id ?? '']));
}

/** Print price for a quantity with the selected options, before any delivery surcharge. */
export function priceFor(product: Pick<Product, 'options' | 'runs'>, selection: Selection, quantity: number): number {
  const run = product.runs.find((r) => r.quantity === quantity);
  if (!run) return 0;
  let factor = 1;
  let add = 0;
  for (const group of product.options) {
    const choice = group.choices.find((c) => c.id === selection[group.id]);
    if (!choice) continue;
    factor *= choice.factor ?? 1;
    add += choice.add ?? 0;
  }
  return round2(run.price * factor + add);
}

export function deliverySurcharge(option: DeliveryOption | undefined, price: number): number {
  if (!option || option.surchargeRate === 0) return 0;
  return round2(Math.max(option.surchargeMin, price * option.surchargeRate));
}

export function addWorkingDays(from: Date, days: number): Date {
  const date = new Date(from);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return date;
}

/** Today at the cutoff if it is a weekday and not yet past, otherwise the next working day. */
export function artworkDeadline(now: Date): Date {
  const deadline = new Date(now);
  deadline.setHours(ARTWORK_CUTOFF_HOUR, ARTWORK_CUTOFF_MINUTE, 0, 0);
  const isWeekday = now.getDay() !== 0 && now.getDay() !== 6;
  if (isWeekday && now < deadline) return deadline;
  const next = addWorkingDays(now, 1);
  next.setHours(ARTWORK_CUTOFF_HOUR, ARTWORK_CUTOFF_MINUTE, 0, 0);
  return next;
}
