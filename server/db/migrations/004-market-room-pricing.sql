UPDATE escaperooms
SET price = CASE theme
  WHEN 'The Forgotten Asylum' THEN 42
  WHEN 'The Detective''s Office' THEN 38
  WHEN 'The Lost Expedition' THEN 35
  WHEN 'Signal From Orbit' THEN 52
  WHEN 'The Alchemist''s Vault' THEN 39
  WHEN 'Midnight Heist' THEN 55
  WHEN 'Pharaoh''s Last Oath' THEN 52
  WHEN 'The Great Stage Escape' THEN 35
  WHEN 'Blackwood Ritual' THEN 65
  ELSE price
END,
updated_at = now();

UPDATE bookings AS booking
SET payment_amount = room.price * booking.number_of_players,
    paypal_order_id = NULL,
    paypal_amount = NULL,
    updated_at = now()
FROM escaperooms AS room
WHERE room.id = booking.escape_room_id
  AND booking.payment_status = 'pending';
