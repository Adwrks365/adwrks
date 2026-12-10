-- Recovery eligibility lookup by email (SECURITY DEFINER, boolean only, no data mutation).
-- Apply only with owner approval. Does NOT change RLS or GRANTs on agency_admin_profiles.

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
  if p_email is null or length(trim(p_email)) = 0 or position('@' in p_email) = 0 then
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

comment on function public.agency_admin_recovery_eligible_by_email(text, text) is
  'Password-recovery gate: returns true only when auth email maps to active agency_admin_profiles row on matching deployment lane. No PII returned.';

revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from public;
revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from anon;
revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from authenticated;
grant execute on function public.agency_admin_recovery_eligible_by_email(text, text) to service_role;