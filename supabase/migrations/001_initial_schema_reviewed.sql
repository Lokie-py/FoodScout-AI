-- =============================================================================
-- FoodScout-AI — Phase 3 Initial Database Schema
-- File: supabase/migrations/001_initial_schema.sql
--
-- Tables:
--   1. public.regions
--   2. public.profiles
--   3. public.establishments
--   4. public.menu_items
--   5. public.establishment_claims
--
-- Notes:
--   - Uses TEXT columns with CHECK constraints instead of PostgreSQL ENUMs.
--   - Uses UUID primary keys generated with gen_random_uuid() (PG 13+ built-in).
--   - Enables Row-Level Security (RLS) on all five tables.
--   - Uses SECURITY DEFINER functions with SET search_path = '' to prevent
--     recursive RLS policies and search-path hijacking.
--   - Contains no secrets, seed credentials, or service-role keys.
-- =============================================================================

BEGIN;

-- =============================================================================
-- 1. TABLES
-- =============================================================================

-- 1.1 regions
CREATE TABLE public.regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (char_length(btrim(name)) > 0),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 1.2 profiles (1:1 extension of auth.users)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) > 0),
  role text NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'owner', 'regional_admin')),
  assigned_region_id uuid NULL REFERENCES public.regions(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_profiles_admin_region_assignment CHECK (
    (role = 'regional_admin' AND assigned_region_id IS NOT NULL)
    OR (role <> 'regional_admin' AND assigned_region_id IS NULL)
  )
);

-- 1.3 establishments
CREATE TABLE public.establishments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  owner_id uuid NULL UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  region_id uuid NOT NULL REFERENCES public.regions(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (char_length(btrim(name)) > 0),
  owner_display_name text NULL,
  type text NOT NULL
    CHECK (type IN ('mess', 'hotel', 'canteen', 'budget_meals')),
  description text NOT NULL DEFAULT '',
  address text NOT NULL CHECK (char_length(btrim(address)) > 0),
  area text NOT NULL CHECK (char_length(btrim(area)) > 0),
  phone text NULL,
  email text NULL,
  opening_hours text NULL,
  rating numeric(2,1) NULL CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5)),
  image_url text NULL,
  image_alt text NULL,
  highlights text[] NOT NULL DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'inactive')),
  menu_updated_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 1.4 menu_items
CREATE TABLE public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) > 0),
  description text NULL,
  price numeric(8,2) NOT NULL CHECK (price > 0),
  category text NOT NULL
    CHECK (category IN ('breakfast', 'lunch', 'snacks', 'dinner')),
  dietary text NOT NULL
    CHECK (dietary IN ('vegetarian', 'non_vegetarian')),
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 1.5 establishment_claims
CREATE TABLE public.establishment_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  claimant_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz NULL,
  rejection_reason text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_establishment_claims_review_state CHECK (
    (status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL AND rejection_reason IS NULL)
    OR (status = 'approved' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND rejection_reason IS NULL)
    OR (status = 'rejected' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
  )
);

-- =============================================================================
-- 2. INDEXES
-- =============================================================================

-- profiles
CREATE INDEX idx_profiles_role_assigned_region
  ON public.profiles (role, assigned_region_id);

-- establishments (slug and owner_id already have unique B-tree indexes)
CREATE INDEX idx_establishments_status_region_type
  ON public.establishments (status, region_id, type);

CREATE INDEX idx_establishments_area
  ON public.establishments (area);

CREATE INDEX idx_establishments_menu_updated_at
  ON public.establishments (menu_updated_at DESC);

-- menu_items
CREATE INDEX idx_menu_items_establishment_category_available
  ON public.menu_items (establishment_id, category, is_available);

CREATE INDEX idx_menu_items_available_dietary_price
  ON public.menu_items (dietary, price)
  WHERE is_available = true;

-- establishment_claims
-- Rule: at most ONE pending claim per establishment.
-- Deliberately does NOT limit pending claims per claimant/owner.
CREATE UNIQUE INDEX uq_establishment_claims_one_pending_per_establishment
  ON public.establishment_claims (establishment_id)
  WHERE status = 'pending';

CREATE INDEX idx_establishment_claims_claimant_status
  ON public.establishment_claims (claimant_id, status);

CREATE INDEX idx_establishment_claims_status_created_at
  ON public.establishment_claims (status, created_at DESC);

CREATE INDEX idx_establishment_claims_reviewed_by
  ON public.establishment_claims (reviewed_by)
  WHERE reviewed_by IS NOT NULL;

-- =============================================================================
-- 3. NON-RECURSIVE RLS HELPER FUNCTIONS
-- =============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.role
  FROM public.profiles AS p
  WHERE p.id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_region_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.assigned_region_id
  FROM public.profiles AS p
  WHERE p.id = auth.uid()
    AND p.role = 'regional_admin';
$$;

CREATE OR REPLACE FUNCTION public.is_admin_of_region(p_region_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS p
    WHERE p.id = auth.uid()
      AND p.role = 'regional_admin'
      AND p.assigned_region_id = p_region_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_of_establishment(p_establishment_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.establishments AS e
    INNER JOIN public.profiles AS p
      ON p.id = auth.uid()
    WHERE e.id = p_establishment_id
      AND p.role = 'regional_admin'
      AND p.assigned_region_id = e.region_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_establishment_owner(p_establishment_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.establishments AS e
    WHERE e.id = p_establishment_id
      AND e.owner_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_owns_establishment()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.establishments AS e
    WHERE e.owner_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_establishment_claimable(p_establishment_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.establishments AS e
    WHERE e.id = p_establishment_id
      AND e.owner_id IS NULL
  );
$$;

-- Allows a regional admin to read profiles of:
--   - owners assigned to an establishment in their region, or
--   - claimants with a claim against an establishment in their region.
CREATE OR REPLACE FUNCTION public.can_admin_view_profile(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS admin_p
    WHERE admin_p.id = auth.uid()
      AND admin_p.role = 'regional_admin'
      AND (
        EXISTS (
          SELECT 1
          FROM public.establishments AS e
          WHERE e.owner_id = p_profile_id
            AND e.region_id = admin_p.assigned_region_id
        )
        OR EXISTS (
          SELECT 1
          FROM public.establishment_claims AS c
          INNER JOIN public.establishments AS e
            ON e.id = c.establishment_id
          WHERE c.claimant_id = p_profile_id
            AND e.region_id = admin_p.assigned_region_id
        )
      )
  );
$$;

-- =============================================================================
-- 4. TRIGGER FUNCTIONS & TRIGGERS
-- =============================================================================

-- 4.1 Reusable updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_regions_set_updated_at
  BEFORE UPDATE ON public.regions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_establishments_set_updated_at
  BEFORE UPDATE ON public.establishments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_menu_items_set_updated_at
  BEFORE UPDATE ON public.menu_items
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_establishment_claims_set_updated_at
  BEFORE UPDATE ON public.establishment_claims
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4.2 Refresh establishments.menu_updated_at when menu_items change
CREATE OR REPLACE FUNCTION public.touch_establishment_menu_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE public.establishments
    SET menu_updated_at = now()
    WHERE id = OLD.establishment_id;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' AND OLD.establishment_id IS DISTINCT FROM NEW.establishment_id THEN
    UPDATE public.establishments
    SET menu_updated_at = now()
    WHERE id IN (OLD.establishment_id, NEW.establishment_id);
    RETURN NEW;
  ELSE
    UPDATE public.establishments
    SET menu_updated_at = now()
    WHERE id = NEW.establishment_id;
    RETURN NEW;
  END IF;
END;
$$;

CREATE TRIGGER trg_menu_items_touch_establishment
  AFTER INSERT OR UPDATE OR DELETE ON public.menu_items
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_establishment_menu_updated_at();

-- 4.3 Ensure establishments.owner_id always points to a profile with role = 'owner'
CREATE OR REPLACE FUNCTION public.ensure_owner_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
BEGIN
  IF NEW.owner_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT p.role
  INTO v_role
  FROM public.profiles AS p
  WHERE p.id = NEW.owner_id;

  IF v_role IS DISTINCT FROM 'owner' THEN
    RAISE EXCEPTION 'establishments.owner_id must reference a profile with role = ''owner''.'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_establishments_ensure_owner_role
  BEFORE INSERT OR UPDATE OF owner_id ON public.establishments
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_owner_profile_role();

-- 4.4 Prevent direct client modification of protected profile fields
-- (Applies to anon/authenticated callers; service_role, migrations, and
--  SECURITY DEFINER functions owned by postgres are permitted.)
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Cannot modify profile id.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Users cannot modify their own role.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.assigned_region_id IS DISTINCT FROM OLD.assigned_region_id THEN
      RAISE EXCEPTION 'Users cannot modify their own assigned region.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Cannot modify created_at.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_protect_privileged_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_fields();

-- 4.5 Prevent direct client modification of protected establishment fields
--   - All authenticated callers cannot directly change id, owner_id,
--     menu_updated_at, or created_at (ownership is assigned via claim approval
--     RPC or privileged backend operations; menu_updated_at is trigger-managed).
--   - Non-admin callers (owners) additionally cannot change region_id,
--     status, or rating.
CREATE OR REPLACE FUNCTION public.protect_establishment_privileged_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Cannot modify establishment id.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Cannot modify created_at.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.menu_updated_at IS DISTINCT FROM OLD.menu_updated_at THEN
      RAISE EXCEPTION 'menu_updated_at is managed automatically by menu_items updates.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
      RAISE EXCEPTION 'Establishment ownership can only be assigned through claim approval.'
        USING ERRCODE = '42501';
    END IF;

    IF NOT public.is_admin_of_region(OLD.region_id) THEN
      IF NEW.region_id IS DISTINCT FROM OLD.region_id THEN
        RAISE EXCEPTION 'Owners cannot modify establishment region_id.'
          USING ERRCODE = '42501';
      END IF;

      IF NEW.status IS DISTINCT FROM OLD.status THEN
        RAISE EXCEPTION 'Owners cannot modify establishment status.'
          USING ERRCODE = '42501';
      END IF;

      IF NEW.rating IS DISTINCT FROM OLD.rating THEN
        RAISE EXCEPTION 'Owners cannot modify establishment rating.'
          USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_establishments_protect_privileged_fields
  BEFORE UPDATE ON public.establishments
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_establishment_privileged_fields();

-- 4.6 Auto-create public.profiles row on Supabase Auth signup
-- Security rule: Public signup can ONLY assign 'student' or 'owner'.
-- Any attempt to supply 'regional_admin' (or any invalid value) coerces to 'student'.
-- No establishment row is fabricated during signup; owner onboarding happens later.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_requested_role text;
  v_safe_role text;
  v_full_name text;
BEGIN
  v_requested_role := lower(btrim(COALESCE(NEW.raw_user_meta_data ->> 'role', '')));

  IF v_requested_role = 'owner' THEN
    v_safe_role := 'owner';
  ELSE
    v_safe_role := 'student';
  END IF;

  v_full_name := NULLIF(btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), '');
  IF v_full_name IS NULL THEN
    v_full_name := NULLIF(btrim(split_part(COALESCE(NEW.email, ''), '@', 1)), '');
  END IF;
  IF v_full_name IS NULL THEN
    v_full_name := 'User';
  END IF;

  INSERT INTO public.profiles (id, full_name, role, assigned_region_id)
  VALUES (NEW.id, v_full_name, v_safe_role, NULL);

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- 5. ATOMIC OWNERSHIP CLAIM WORKFLOW FUNCTIONS (RPC)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.approve_establishment_claim(p_claim_id uuid)
RETURNS public.establishment_claims
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid;
  v_admin_role text;
  v_admin_region_id uuid;
  v_claim public.establishment_claims%ROWTYPE;
  v_establishment public.establishments%ROWTYPE;
  v_claimant_role text;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  SELECT p.role, p.assigned_region_id
  INTO v_admin_role, v_admin_region_id
  FROM public.profiles AS p
  WHERE p.id = v_caller_id;

  IF v_admin_role IS DISTINCT FROM 'regional_admin' OR v_admin_region_id IS NULL THEN
    RAISE EXCEPTION 'Only regional admins with an assigned region can approve claims.'
      USING ERRCODE = '42501';
  END IF;

  -- Lock claim row first to serialize concurrent review attempts.
  SELECT *
  INTO v_claim
  FROM public.establishment_claims
  WHERE id = p_claim_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ownership claim not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_claim.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending claims can be approved (current status: %).', v_claim.status
      USING ERRCODE = '22023';
  END IF;

  IF v_claim.claimant_id = v_caller_id THEN
    RAISE EXCEPTION 'A claimant cannot approve their own ownership claim.'
      USING ERRCODE = '42501';
  END IF;

  -- Lock establishment row to prevent concurrent ownership assignment.
  SELECT *
  INTO v_establishment
  FROM public.establishments
  WHERE id = v_claim.establishment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Establishment not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_establishment.region_id IS DISTINCT FROM v_admin_region_id THEN
    RAISE EXCEPTION 'You can only approve claims for establishments in your assigned region.'
      USING ERRCODE = '42501';
  END IF;

  IF v_establishment.owner_id IS NOT NULL THEN
    RAISE EXCEPTION 'This establishment already has an assigned owner.'
      USING ERRCODE = '23505';
  END IF;

  SELECT p.role
  INTO v_claimant_role
  FROM public.profiles AS p
  WHERE p.id = v_claim.claimant_id;

  IF v_claimant_role IS DISTINCT FROM 'owner' THEN
    RAISE EXCEPTION 'Claimant must have the owner role before ownership can be assigned.'
      USING ERRCODE = '23514';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.establishments AS e
    WHERE e.owner_id = v_claim.claimant_id
  ) THEN
    RAISE EXCEPTION 'Claimant already manages another establishment.'
      USING ERRCODE = '23505';
  END IF;

  -- Atomically assign ownership and mark the claim approved.
  UPDATE public.establishments
  SET owner_id = v_claim.claimant_id
  WHERE id = v_establishment.id;

  UPDATE public.establishment_claims
  SET status = 'approved',
      reviewed_by = v_caller_id,
      reviewed_at = now(),
      rejection_reason = NULL
  WHERE id = v_claim.id
  RETURNING * INTO v_claim;

  RETURN v_claim;
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_establishment_claim(
  p_claim_id uuid,
  p_rejection_reason text DEFAULT NULL
)
RETURNS public.establishment_claims
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid;
  v_admin_role text;
  v_admin_region_id uuid;
  v_claim public.establishment_claims%ROWTYPE;
  v_est_region_id uuid;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  SELECT p.role, p.assigned_region_id
  INTO v_admin_role, v_admin_region_id
  FROM public.profiles AS p
  WHERE p.id = v_caller_id;

  IF v_admin_role IS DISTINCT FROM 'regional_admin' OR v_admin_region_id IS NULL THEN
    RAISE EXCEPTION 'Only regional admins with an assigned region can reject claims.'
      USING ERRCODE = '42501';
  END IF;

  SELECT *
  INTO v_claim
  FROM public.establishment_claims
  WHERE id = p_claim_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ownership claim not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_claim.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending claims can be rejected (current status: %).', v_claim.status
      USING ERRCODE = '22023';
  END IF;

  IF v_claim.claimant_id = v_caller_id THEN
    RAISE EXCEPTION 'A claimant cannot reject their own ownership claim.'
      USING ERRCODE = '42501';
  END IF;

  SELECT e.region_id
  INTO v_est_region_id
  FROM public.establishments AS e
  WHERE e.id = v_claim.establishment_id;

  IF v_est_region_id IS DISTINCT FROM v_admin_region_id THEN
    RAISE EXCEPTION 'You can only reject claims for establishments in your assigned region.'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.establishment_claims
  SET status = 'rejected',
      reviewed_by = v_caller_id,
      reviewed_at = now(),
      rejection_reason = NULLIF(btrim(COALESCE(p_rejection_reason, '')), '')
  WHERE id = v_claim.id
  RETURNING * INTO v_claim;

  RETURN v_claim;
END;
$$;

-- =============================================================================
-- 6. ROW-LEVEL SECURITY (RLS)
-- =============================================================================

ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishment_claims ENABLE ROW LEVEL SECURITY;

-- 6.1 regions policies
CREATE POLICY regions_select_public
  ON public.regions
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- (INSERT, UPDATE, DELETE intentionally denied for anon/authenticated;
--  regions are managed via migrations or trusted server-side admin tooling.)

-- 6.2 profiles policies
CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY profiles_select_admin_scoped
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.can_admin_view_profile(id));

CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- (INSERT handled by on_auth_user_created trigger; DELETE cascades from auth.users.)

-- 6.3 establishments policies
CREATE POLICY establishments_select_active_public
  ON public.establishments
  FOR SELECT
  TO anon, authenticated
  USING (status = 'active');

CREATE POLICY establishments_select_own
  ON public.establishments
  FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY establishments_select_admin_region
  ON public.establishments
  FOR SELECT
  TO authenticated
  USING (public.is_admin_of_region(region_id));

-- Allows an onboarded owner who does not yet own an establishment to submit
-- a brand-new listing in 'pending' status (with real region/address details).
CREATE POLICY establishments_insert_owner_pending
  ON public.establishments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() = 'owner'
    AND owner_id = auth.uid()
    AND status = 'pending'
    AND rating IS NULL
    AND menu_updated_at IS NULL
    AND NOT public.current_user_owns_establishment()
  );

-- Regional admins can create establishments only in their assigned region
-- and without directly bypassing claim approval (owner_id must be NULL).
CREATE POLICY establishments_insert_admin_region
  ON public.establishments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin_of_region(region_id)
    AND owner_id IS NULL
  );

CREATE POLICY establishments_update_own
  ON public.establishments
  FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY establishments_update_admin_region
  ON public.establishments
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_of_region(region_id))
  WITH CHECK (public.is_admin_of_region(region_id));

CREATE POLICY establishments_delete_admin_region
  ON public.establishments
  FOR DELETE
  TO authenticated
  USING (public.is_admin_of_region(region_id));

-- 6.4 menu_items policies
CREATE POLICY menu_items_select_available_public
  ON public.menu_items
  FOR SELECT
  TO anon, authenticated
  USING (
    is_available = true
    AND EXISTS (
      SELECT 1
      FROM public.establishments AS e
      WHERE e.id = menu_items.establishment_id
        AND e.status = 'active'
    )
  );

CREATE POLICY menu_items_select_owner
  ON public.menu_items
  FOR SELECT
  TO authenticated
  USING (public.is_establishment_owner(establishment_id));

CREATE POLICY menu_items_select_admin_region
  ON public.menu_items
  FOR SELECT
  TO authenticated
  USING (public.is_admin_of_establishment(establishment_id));

CREATE POLICY menu_items_insert_owner
  ON public.menu_items
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_establishment_owner(establishment_id));

CREATE POLICY menu_items_update_owner
  ON public.menu_items
  FOR UPDATE
  TO authenticated
  USING (public.is_establishment_owner(establishment_id))
  WITH CHECK (public.is_establishment_owner(establishment_id));

CREATE POLICY menu_items_delete_owner
  ON public.menu_items
  FOR DELETE
  TO authenticated
  USING (public.is_establishment_owner(establishment_id));

-- 6.5 establishment_claims policies
CREATE POLICY establishment_claims_select_own
  ON public.establishment_claims
  FOR SELECT
  TO authenticated
  USING (claimant_id = auth.uid());

CREATE POLICY establishment_claims_select_admin_region
  ON public.establishment_claims
  FOR SELECT
  TO authenticated
  USING (public.is_admin_of_establishment(establishment_id));

-- Owners may submit pending claims for unclaimed establishments.
-- Does NOT restrict an owner to one pending claim globally; the unique
-- partial index limits at most one pending claim per establishment.
CREATE POLICY establishment_claims_insert_owner
  ON public.establishment_claims
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() = 'owner'
    AND claimant_id = auth.uid()
    AND status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND rejection_reason IS NULL
    AND NOT public.current_user_owns_establishment()
    AND public.is_establishment_claimable(establishment_id)
  );

-- Owners may withdraw their own pending claim.
CREATE POLICY establishment_claims_delete_own_pending
  ON public.establishment_claims
  FOR DELETE
  TO authenticated
  USING (
    claimant_id = auth.uid()
    AND status = 'pending'
  );

-- (UPDATE is intentionally denied for anon/authenticated. Claims can only be
--  approved or rejected via approve_establishment_claim / reject_establishment_claim.)

-- =============================================================================
-- 7. FUNCTION PRIVILEGE HARDENING
-- =============================================================================

-- Trigger functions: not directly callable by clients.
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.touch_establishment_menu_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ensure_owner_profile_role() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_privileged_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_establishment_privileged_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- RLS helper functions: callable only by authenticated role.
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.current_user_region_id() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin_of_region(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin_of_establishment(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_establishment_owner(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.current_user_owns_establishment() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_establishment_claimable(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.can_admin_view_profile(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_region_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_of_region(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_of_establishment(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_establishment_owner(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_owns_establishment() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_establishment_claimable(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_admin_view_profile(uuid) TO authenticated;

-- Claim workflow RPCs: callable only by authenticated users (role and region
-- are strictly verified inside each function body).
REVOKE ALL ON FUNCTION public.approve_establishment_claim(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reject_establishment_claim(uuid, text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.approve_establishment_claim(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_establishment_claim(uuid, text) TO authenticated;


-- =============================================================================
-- 8. EXPLICIT DATA API TABLE PRIVILEGES
-- =============================================================================
-- RLS policies do not grant table-level privileges. These grants make the
-- intended tables reachable through Supabase's Data API while RLS continues
-- to decide which rows each caller can access.
--
-- Note: the Supabase project was created with automatic API grants disabled,
-- so these explicit grants are required for the client roles used below.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public discovery: RLS limits anonymous/authenticated users to active
-- establishments and available menu items at active establishments.
GRANT SELECT ON TABLE public.regions TO anon, authenticated;
GRANT SELECT ON TABLE public.establishments TO anon, authenticated;
GRANT SELECT ON TABLE public.menu_items TO anon, authenticated;

-- Profile access: users can read their own profile (and scoped profiles for
-- regional admins); direct updates are restricted to full_name only.
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name) ON TABLE public.profiles TO authenticated;

-- Establishment and menu writes are further restricted by RLS and trigger
-- guards. Owners and regional admins receive only the operations their
-- applicable policies permit.
GRANT INSERT, UPDATE, DELETE ON TABLE public.establishments TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.menu_items TO authenticated;

-- Claimants can create/withdraw their own pending claims. Admin review is
-- performed through the approved/rejected SECURITY DEFINER RPC functions.
GRANT SELECT, INSERT, DELETE ON TABLE public.establishment_claims TO authenticated;

-- No anon write privileges are granted. No direct UPDATE privilege is granted
-- on establishment_claims; status changes must use the review RPC functions.

COMMIT;
