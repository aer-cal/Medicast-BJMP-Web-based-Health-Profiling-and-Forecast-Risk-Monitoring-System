-- Add foreign key constraint to hr_a_medical_history table
-- This will link hr_info_id to the id primary key in hr_info table

-- First, ensure the hr_info_id column exists and has the correct data type
-- (This step is optional if the column already exists with correct type)
ALTER TABLE `hr_a_medical_history` 
MODIFY COLUMN `hr_info_id` INT(11) NOT NULL;

-- Add the foreign key constraint
ALTER TABLE `hr_a_medical_history` 
ADD CONSTRAINT `fk_medical_history_hr_info` 
FOREIGN KEY (`hr_info_id`) 
REFERENCES `hr_info` (`id`) 
ON DELETE CASCADE 
ON UPDATE CASCADE;

-- Verify the foreign key was created successfully
SHOW CREATE TABLE `hr_a_medical_history`;

-- Optional: Check for any orphaned records before adding the constraint
-- (Run this query first to identify any hr_info_id values that don't exist in hr_info table)
-- SELECT mh.hr_info_id 
-- FROM hr_a_medical_history mh 
-- LEFT JOIN hr_info hi ON mh.hr_info_id = hi.id 
-- WHERE hi.id IS NULL;
