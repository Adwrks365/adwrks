-- Read-only audit: auth users vs agency_admin_profiles (run in SQL Editor; no PII).
-- Do not paste results with raw emails into public tickets.

select
  (select count(*)::int from auth.users) as auth_user_count,
  (select count(*)::int from public.agency_admin_profiles) as profile_row_count,
  (select count(*)::int
   from public.agency_admin_profiles p
   inner join auth.users u on u.id = p.user_id) as profiles_joined_to_auth;

select
  p.role,
  p.is_active,
  p.env_lane,
  count(*)::int as n
from public.agency_admin_profiles p
group by 1, 2, 3
order by 1, 2, 3;

select
  count(*)::int as auth_users_without_profile
from auth.users u
where not exists (
  select 1 from public.agency_admin_profiles p where p.user_id = u.id
);

-- Optional: verify your account exists (run locally only; shows user_id + email to you alone):
-- select u.id as user_id, u.email, p.role, p.is_active, p.env_lane
-- from auth.users u
-- left join public.agency_admin_profiles p on p.user_id = u.id
-- order by u.created_at desc;