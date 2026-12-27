-- The beta's database only (npm run deploy:beta in CLAUDE.md): someone who
-- signs in for the first time starts in Math, with the daily reminder off,
-- since the beta sends none.
CREATE TRIGGER IF NOT EXISTS beta_start AFTER INSERT ON users
BEGIN
  UPDATE users SET lang = 'math', remind_at = NULL WHERE sub = NEW.sub;
END;
