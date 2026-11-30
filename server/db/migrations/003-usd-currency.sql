UPDATE escaperooms
SET price = CASE theme
  WHEN 'The Forgotten Asylum' THEN 35
  WHEN 'The Detective''s Office' THEN 30
  WHEN 'The Lost Expedition' THEN 28
  WHEN 'Signal From Orbit' THEN 42
  WHEN 'The Alchemist''s Vault' THEN 34
  WHEN 'Midnight Heist' THEN 45
  WHEN 'Pharaoh''s Last Oath' THEN 40
  WHEN 'The Great Stage Escape' THEN 28
  WHEN 'Blackwood Ritual' THEN 50
  ELSE GREATEST(1, ROUND(price / 41.0)::integer)
END,
updated_at = now();

UPDATE bookings AS booking
SET payment_amount = room.price * booking.number_of_players,
    paypal_order_id = CASE WHEN booking.payment_status = 'pending' THEN NULL ELSE booking.paypal_order_id END,
    paypal_amount = CASE WHEN booking.payment_status = 'pending' THEN NULL ELSE booking.paypal_amount END,
    updated_at = now()
FROM escaperooms AS room
WHERE room.id = booking.escape_room_id;
