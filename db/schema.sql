DROP TABLE IF EXISTS plant;

CREATE TYPE growth_state AS ENUM (
    'seedling',
    'germinating',
    'vegetative',
    'flower',
    'fruit'
);

CREATE TABLE plant (
    id serial PRIMARY KEY,
    name varchar(255) NOT NULL,
    description text,
    image text NOT NULL,
    watering_interval_days int NOT NULL,
    last_watered timestamp,
    weeks_until_harvest int,
    seeding_time date NOT NULL, -- alter kann daraus berechnet werden
    health int NOT NULL, -- 0 - 10
    growth_state growth_state NOT NULL,
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL
);

