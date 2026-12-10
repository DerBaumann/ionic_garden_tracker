DROP TABLE plants;

DROP TYPE growth_state;

CREATE TYPE growth_state AS ENUM (
    'seed',
    'seedling',
    'vegetative',
    'flowering',
    'fruiting',
    'mature'
);

CREATE TABLE plants (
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

CREATE POLICY "Allow public access to plants" ON public.plants
    FOR ALL TO anon, authenticated
    USING (TRUE)
    WITH CHECK (TRUE);

-- ADDED: Create a public bucket for plant photos
INSERT INTO storage.buckets (id, name, public)
    VALUES ('plant-images', 'plant-images', TRUE)
ON CONFLICT (id)
    DO NOTHING;

-- ADDED: Allow uploading and reading images in the bucket
CREATE POLICY "Allow public uploads to plant-images" ON storage.objects
    FOR INSERT TO anon, authenticated
    WITH CHECK (bucket_id = 'plant-images');

CREATE POLICY "Allow public read from plant-images" ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id = 'plant-images');

