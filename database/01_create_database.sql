-- =====================================================================
-- Scent Stories - step 1: create the database (PostgreSQL)
-- Run while connected to the default "postgres" database:
--   psql -U postgres -f 01_create_database.sql
-- or in pgAdmin: right-click Databases > Create > Database... > name: scent_stories_db
-- =====================================================================
CREATE DATABASE scent_stories_db
    WITH ENCODING = 'UTF8';
