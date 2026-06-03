// Genera la URL wa.me con el resumen del pedido para que el dueño lo reciba.

import { formatPrice } from './format';

const NUMERO = import.meta.env.VITE_WHATSAPP_NUMBER || '';

export function urlWhatsappPedido({ cliente, items, total, pedidoId, notas }) {
  const lineas = [
    `*Nuevo pedido${pedidoId ? ` #${pedidoId.slice(0, 6).toUpperCase()}` : ''}*`,
    `Cliente: ${cliente.nombre}`,
    `Teléfono: ${cliente.telefono}`,
  ];
  if (cliente.email) lineas.push(`Email: ${cliente.email}`);
  if (cliente.vehiculo) lineas.push(`Vehículo: ${cliente.vehiculo}`);
  if (cliente.patente) lineas.push(`Patente: ${cliente.patente}`);
  lineas.push('');
  lineas.push('*Productos:*');
  items.forEach((it) => {
    lineas.push(`• ${it.cantidad} x ${it.nombre} — ${formatPrice(it.subtotal)}`);
  });
  lineas.push('');
  lineas.push(`*Total: ${formatPrice(total)}*`);
  if (notas) {
    lineas.push('');
    lineas.push(`Notas: ${notas}`);
  }
  const texto = encodeURIComponent(lineas.join('\n'));
  return `https://wa.me/${NUMERO}?text=${texto}`;
}
