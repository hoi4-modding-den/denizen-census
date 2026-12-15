INSERT INTO census_forms (
  census_year,
  closes_at,
  questions
)
VALUES (
  2026,
  '2026-12-01T00:00:00Z',
  '{}'::jsonb
)
ON CONFLICT (census_year) DO UPDATE
SET
  closes_at = EXCLUDED.closes_at,
  questions = EXCLUDED.questions;

DELETE FROM census_submissions
WHERE census_year = 2026
  AND census_identity LIKE 'test-%';

INSERT INTO census_submissions (
  census_identity,
  census_year,
  answers,
  status,
  submitted_at
)
SELECT
  'test-' || LPAD(index::text, 3, '0'),
  2026,
  jsonb_build_object(
    'origin', (ARRAY['reddit', 'discord', 'other'])[1 + index % 3],
    'gender', (ARRAY['male', 'female', 'enby', 'other', 'opt_out'])[1 + index % 5],
    'sexuality', (ARRAY['hetero', 'gay', 'bi', 'asexual', 'pan', 'demi', 'queer', 'questioning', 'opt_out'])[1 + index % 9],
    'generation', (ARRAY['gen_alpha', 'gen_z', 'millennials', 'gen_x', 'boomers', 'opt_out'])[1 + index % 6],
    'country', (ARRAY['US', 'GB', 'DE', 'FR', 'CA', 'AU', 'JP', 'BR'])[1 + index % 8],
    'languages', (((index - 1) % 10) + 1)::text,
    'politicalAlignment', (ARRAY['far_left', 'left', 'mod_left', 'center', 'mod_right', 'right', 'far_right', 'opt_out'])[1 + index % 8],
    'religion', (ARRAY['christian', 'islam', 'judaism', 'hinduism', 'buddhist', 'paganism', 'agnostic', 'other', 'opt_out'])[1 + index % 9],
    'education', (ARRAY['middle_school', 'high_school_grad', 'associates_degree', 'bachelors_degree', 'masters_degree', 'doctorate_degree'])[1 + index % 6],
    'excited', (ARRAY['yes', 'no'])[1 + index % 2],
    'discord', (((index - 1) % 10) + 1)::text,
    'subreddit', (((index * 3 - 1) % 10) + 1)::text,
    'aiOpinion', (ARRAY['yes_worked', 'yes_not_worked', 'no_maybe', 'no_wont'])[1 + index % 4],
    'favouriteMod', (ARRAY['muller', 'green', 'tom', 'burger', 'glug', 'mike', 'blue', 'kas', 'meep', 'none'])[1 + index % 10]
  ),
  'submitted',
  now()
FROM generate_series(1, 100) AS index;