ALTER TABLE public.customers
  ADD COLUMN customer_type VARCHAR(20) NOT NULL DEFAULT 'residential',
  ADD COLUMN customer_status VARCHAR(20) NOT NULL DEFAULT 'lead';

ALTER TABLE public.customers
  ADD CONSTRAINT customers_type_check
    CHECK (customer_type IN ('residential', 'commercial')),
  ADD CONSTRAINT customers_status_check
    CHECK (customer_status IN ('active', 'lead', 'inactive'));

UPDATE public.customers
SET customer_status = 'active'
WHERE user_id IS NOT NULL;

ALTER TABLE public.staff_members
  ADD COLUMN email VARCHAR(254),
  ADD COLUMN phone VARCHAR(30),
  ADD COLUMN availability VARCHAR(20) NOT NULL DEFAULT 'full_time';

ALTER TABLE public.staff_members
  ADD CONSTRAINT staff_availability_check
    CHECK (
      availability IN ('full_time', 'part_time', 'contract', 'on_call')
    );

CREATE INDEX customers_status_idx
  ON public.customers (customer_status);

CREATE INDEX staff_members_status_idx
  ON public.staff_members (employment_status);

CREATE UNIQUE INDEX staff_members_email_lower_unique
  ON public.staff_members (LOWER(email))
  WHERE email IS NOT NULL;