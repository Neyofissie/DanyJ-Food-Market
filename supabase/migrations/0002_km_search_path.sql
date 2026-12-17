-- Hardening flagged by the Supabase security advisor.
alter function public.km(double precision, double precision, double precision, double precision) set search_path = public;
