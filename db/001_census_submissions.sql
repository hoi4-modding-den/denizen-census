CREATE TABLE census_submissions (
  census_identity text NOT NULL,
  census_year integer NOT NULL,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  PRIMARY KEY (census_identity, census_year)
);

CREATE TABLE IF NOT EXISTS census_forms (
  census_year integer NOT NULL PRIMARY KEY,
  closes_at timestamptz NOT NULL,
  questions jsonb NOT NULL
);
