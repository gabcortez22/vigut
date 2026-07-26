-- La condicion de pago se elige por pedido (orders.payment_type), no por cliente.
ALTER TABLE "clients" DROP COLUMN "payment_terms";
