// Shared list parameters (search, filter, sort, page) for the admin lists. Pure helpers, no database access.
export const PAGE_SIZE = 25;
type SP = Record<string, string | string[] | undefined>;
export type ListParams = { q: string; page: number; sort: string; dir: "asc" | "desc"; filter: string };
export type ListConfig = { sorts: string[]; sort: string; dir?: "asc" | "desc"; filters: string[]; filter: string };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseList(sp: SP, c: ListConfig): ListParams {
  const sort = c.sorts.includes(one(sp.sort)) ? one(sp.sort) : c.sort;
  const dirIn = one(sp.dir);
  const dir = dirIn === "asc" || dirIn === "desc" ? dirIn : c.dir ?? "desc";
  const filter = c.filters.includes(one(sp.filter)) ? one(sp.filter) : c.filter;
  const page = Math.max(1, Math.floor(Number(one(sp.page))) || 1);
  return { q: one(sp.q).trim().slice(0, 80), page, sort, dir, filter };
}

/** Builds a URL for the same list with some parameters changed. Defaults are left out to keep URLs short. */
export function listHref(base: string, cur: ListParams, c: ListConfig, over: Partial<ListParams> = {}) {
  const p = { ...cur, ...over };
  const u = new URLSearchParams();
  if (p.q) u.set("q", p.q);
  if (p.filter !== c.filter) u.set("filter", p.filter);
  if (p.sort !== c.sort || p.dir !== (c.dir ?? "desc")) { u.set("sort", p.sort); u.set("dir", p.dir); }
  if (p.page > 1) u.set("page", String(p.page));
  const s = u.toString();
  return s ? `${base}?${s}` : base;
}

/** Escapes a search term for use inside an ILIKE pattern. */
export const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;
export const offsetFor = (page: number) => (page - 1) * PAGE_SIZE;
export const clampPage = (page: number, total: number) => Math.min(page, Math.max(1, Math.ceil(total / PAGE_SIZE)));
