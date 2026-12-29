-- Server time: a player's clock is the clock of the realms their character is on, no longer their browser's.
-- Stored times are instants, so nothing moves; only the clock they are read on changes.
UPDATE "users" SET "time_zone" = CASE (
    SELECT c."region" FROM "characters" c WHERE c."user_id" = "users"."id" ORDER BY c."id" DESC LIMIT 1
  )
  WHEN 'US' THEN 'America/Los_Angeles'
  WHEN 'KR' THEN 'Asia/Seoul'
  WHEN 'TW' THEN 'Asia/Taipei'
  ELSE 'Europe/Paris'
END;
