-- Add username as nullable first so existing users can be updated.
ALTER TABLE "User" ADD COLUMN "username" TEXT;

-- Backfill existing users with a unique username based on email + user ID.
UPDATE "User"
SET "username" =
  LEFT(
    REGEXP_REPLACE(
      LOWER(SPLIT_PART("email", '@', 1)),
      '[^a-z0-9_]+',
      '_',
      'g'
    ),
    20
  ) || '_' || LEFT(REPLACE("id", '-', ''), 6);

-- Enforce required and unique usernames.
ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");