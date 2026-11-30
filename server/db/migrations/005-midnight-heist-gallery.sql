UPDATE escaperooms
SET gallery = jsonb_build_array(
  '/images/rooms/midnight-heist-laser-corridor.jpg',
  '/images/rooms/midnight-heist-vault-mechanism.jpg',
  '/images/rooms/midnight-heist-blueprints.jpg'
),
updated_at = now()
WHERE theme = 'Midnight Heist';
