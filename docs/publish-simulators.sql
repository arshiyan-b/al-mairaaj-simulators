-- Publishes the first four simulators for students and teachers.
-- Run on the main Al Mairaaj database AFTER deploying simulators.almairaaj.com.

-- 1. Check first: this should return 4 rows, each with the right subject_id.
SELECT id, uuid, title, slug, subject_id, status, page_path, thumbnail
FROM simulators
WHERE uuid IN (
  '355fda60-acdc-11f1-8cc0-842afd7f38b4',
  'b7accae3-a806-46f3-be44-99061ee4178c',
  '355fd863-acdc-11f1-8cc0-842afd7f38b4',
  '47f6a2e6-eb57-4cf4-876c-3b1428cef091'
);

-- 2. Publish.
UPDATE simulators
SET status = 'published',
    page_path = CONCAT('https://simulators.almairaaj.com/', CASE uuid
      WHEN '355fda60-acdc-11f1-8cc0-842afd7f38b4' THEN 'solar-system'
      WHEN 'b7accae3-a806-46f3-be44-99061ee4178c' THEN 'cell-structure'
      WHEN '355fd863-acdc-11f1-8cc0-842afd7f38b4' THEN 'periodic-table'
      WHEN '47f6a2e6-eb57-4cf4-876c-3b1428cef091' THEN 'pendulum'
    END),
    thumbnail = CONCAT('https://simulators.almairaaj.com/thumbs/', CASE uuid
      WHEN '355fda60-acdc-11f1-8cc0-842afd7f38b4' THEN 'solar-system.webp'
      WHEN 'b7accae3-a806-46f3-be44-99061ee4178c' THEN 'cell-structure.webp'
      WHEN '355fd863-acdc-11f1-8cc0-842afd7f38b4' THEN 'periodic-table.webp'
      WHEN '47f6a2e6-eb57-4cf4-876c-3b1428cef091' THEN 'pendulum.webp'
    END)
WHERE uuid IN (
  '355fda60-acdc-11f1-8cc0-842afd7f38b4',
  'b7accae3-a806-46f3-be44-99061ee4178c',
  '355fd863-acdc-11f1-8cc0-842afd7f38b4',
  '47f6a2e6-eb57-4cf4-876c-3b1428cef091'
);
