-- Recovery eligibility lookup by email (SECURITY DEFINER, boolean only, no data mutation).
-- Apply only with owner approval. Does NOT change RLS or GRANTs on agency_admin_profiles.

create or replace function public.agency_admin_recovery_eligible_by_email(
  p_email text,
  p_deployment_lane text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_role text;
  v_active boolean;
  v_lane text;
  v_profile_lane text;
  v_deploy_lane text;
begin
  if p_email is null
    or pg_catalog.length(pg_catalog.btrim(p_email)) = 0
    or pg_catalog.strpos(p_email, '@') = 0
  then
    return false;
  end if;

  select u.id into v_uid
  from auth.users u
  where pg_catalog.lower(pg_catalog.btrim(u.email)) = pg_catalog.lower(pg_catalog.btrim(p_email))
  limit 1;

  if v_uid is null then
    return false;
  end if;

  select p.role, p.is_active, p.env_lane
  into v_role, v_active, v_lane
  from public.agency_admin_profiles p
  where p.user_id = v_uid;

  if v_role is null
    or v_role not in ('admin', 'manager')
    or v_active is distinct from true
  then
    return false;
  end if;

  if v_lane = 'preview' then
    v_profile_lane := 'preview';
  elsif v_lane = 'prod' then
    v_profile_lane := 'prod';
  else
    return false;
  end if;

  v_deploy_lane := pg_catalog.lower(pg_catalog.btrim(p_deployment_lane));
  if v_deploy_lane is null or v_deploy_lane = '' then
    v_deploy_lane := 'prod';
  end if;

  if v_deploy_lane in ('preview', 'qa') then
    return v_profile_lane = 'preview';
  elsif v_deploy_lane = 'prod' then
    return v_profile_lane = 'prod';
  end if;

  return false;
end;
$$;

comment on function public.agency_admin_recovery_eligible_by_email(text, text) is
  'Password-recovery gate: active admin/manager profile on matching prod/preview lane only. Boolean result, no PII.';

revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from public;
revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from anon;
revoke all on function public.agency_admin_recovery_eligible_by_email(text, text) from authenticated;
grant execute on function public.agency_admin_recovery_eligible_by_email(text, text) to service_role;