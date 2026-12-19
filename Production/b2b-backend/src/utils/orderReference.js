export function withOrderReference(order) {
  if (!order) return order;
  const record = order.toObject ? order.toObject() : order;
  const id = String(record._id ?? record.id ?? '');
  if (!/^[a-f0-9]{24}$/i.test(id)) return record;
  const orderNumber = record.orderNumber || `DD-O${BigInt(`0x${id}`).toString(36).toUpperCase()}`;
  return { ...record, orderNumber };
}

export function idFromOrderReference(reference) {
  if (!/^DD-O[0-9A-Z]{1,19}$/i.test(reference)) return null;
  let value = 0n;
  for (const char of reference.slice(4).toUpperCase()) value = value * 36n + BigInt(parseInt(char, 36));
  const hex = value.toString(16);
  return hex.length <= 24 ? hex.padStart(24, '0') : null;
}
