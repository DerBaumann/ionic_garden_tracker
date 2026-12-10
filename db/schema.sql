DROP TABLE plant;

DROP TYPE growth_state;

CREATE TYPE growth_state AS ENUM (
    'seed',
    'seedling',
    'vegetative',
    'flowering',
    'fruiting',
    'mature'
);

CREATE TABLE plant (
    id serial PRIMARY KEY,
    name varchar(255) NOT NULL,
    description text,
    image text NOT NULL,
    watering_interval_days int NOT NULL,
    last_watered timestamp,
    weeks_until_harvest int,
    seeding_time date NOT NULL DEFAULT now(), -- alter kann daraus berechnet werden
    health int NOT NULL DEFAULT 10, -- 0 - 10
    growth_state growth_state NOT NULL DEFAULT 'seed',
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
);

