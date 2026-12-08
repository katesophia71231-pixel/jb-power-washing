DROP INDEX IF EXISTS public.staff_members_email_lower_unique;
DROP INDEX IF EXISTS public.staff_members_status_idx;
DROP INDEX IF EXISTS public.customers_status_idx;

ALTER TABLE public.staff_members
  DROP CONSTRAINT IF EXISTS staff_availability_check,
  DROP COLUMN IF EXISTS availability,
  DROP COLUMN IF EXISTS phone,
  DROP COLUMN IF EXISTS email;

ALTER TABLE public.customers
  DROP CONSTRAINT IF EXISTS customers_status_check,
  DROP CONSTRAINT IF EXISTS customers_type_check,
  DROP COLUMN IF EXISTS customer_status,
  DROP COLUMN IF EXISTS customer_type;