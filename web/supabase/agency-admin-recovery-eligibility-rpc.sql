-- Recovery eligibility lookup by email (SECURITY DEFINER).
-- Apply only with owner approval. Does not change RLS policies on agency_admin_profiles.
-- Grants execute to service_role so Preview API can check lane without authenticated session.

create or replace function public.agency_admin_recovery_eligible_by_email(
  p_email text,
  p_deployment_lane text
)
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid;
  v_role text;
  v_active boolean;
  v_lane text;
  v_profile_lane text;
begin
  if p_email is null or position('@' in p_email) = 0 then
    return false;
  end if;

  select u.id into v_uid
  from auth.users u
  where lower(trim(u.email)) = lower(trim(p_email))
  limit 1;

  if v_uid is null then
    return false;
  end if;

  select p.role, p.is_active, p.env_lane
  into v_role, v_active, v_lane
  from public.agency_admin_profiles p
  where p.user_id = v_uid;

  if v_role is null or v_active is distinct from true then
    return false;
  end if;

  v_profile_lane := case when v_lane = 'preview' then 'preview' else 'prod' end;

  if coalesce(lower(trim(p_deployment_lane)), 'prod') in ('preview', 'qa') then
    return v_profile_lane = 'preview';
  end if;

  return v_profile_lane = 'prod';
end;
$$;

revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from public;
grant execute on function public.agency_admin_recovery_eligible_by_email(text, text) to service_role;