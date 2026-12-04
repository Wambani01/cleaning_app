import type { CleanerResponse, MembershipStatus, RequestStatus } from "@/lib/customer";

export type AdminRequest = {
  id: string; requested_date: string; start_time: string; hours: number; notes: string | null; status: RequestStatus; admin_notes: string | null;
  customer_id: string; name: string; email: string; phone: string | null; street: string | null; house_number: string | null; house_number_addition: string | null; postcode: string | null; city: string | null;
  membership_status: MembershipStatus | null; regular_name: string | null;
  cleaner_id: string | null; cleaner_name: string | null; cleaner_phone: string | null; cleaner_response: CleanerResponse | null; decline_reason: string | null;
  r_street: string | null; r_house_number: string | null; r_house_number_addition: string | null; r_postcode: string | null; r_city: string | null;
  property_type: string | null; bedrooms: number | null; bathrooms: number | null; windows: number | null; tasks: string[]; has_pets: boolean | null; supplies_at_home: boolean | null; created_by: string | null;
};

export const REQUEST_SELECT = `r.id, to_char(r.requested_date,'YYYY-MM-DD') as requested_date, to_char(r.start_time,'HH24:MI') as start_time, r.hours::float8 as hours, r.notes, r.status, r.admin_notes,
  w.id as customer_id, w.name, w.email, w.phone, w.street, w.house_number, w.house_number_addition, w.postcode, w.city,
  m.status as membership_status, reg.full_name as regular_name,
  r.cleaner_id, cl.full_name as cleaner_name, cl.phone as cleaner_phone, r.cleaner_response, r.decline_reason,
  r.street as r_street, r.house_number as r_house_number, r.house_number_addition as r_house_number_addition, r.postcode as r_postcode, r.city as r_city,
  r.property_type, r.bedrooms, r.bathrooms, r.windows, r.tasks, r.has_pets, r.supplies_at_home, r.created_by`;
export const REQUEST_JOINS = `from public.cleaning_requests r join public.customer_waitlist w on w.id = r.waitlist_id
  left join public.customer_memberships m on m.waitlist_id = w.id
  left join public.customer_assignments a on a.waitlist_id = w.id left join public.cleaner_applications reg on reg.id = a.regular_cleaner_id
  left join public.cleaner_applications cl on cl.id = r.cleaner_id`;

