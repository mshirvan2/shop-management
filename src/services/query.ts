import type { FilterQuery, Model } from "mongoose";
import { PAGE_SIZE } from "@/lib/constants";
import type { ListParams, Paginated } from "@/types";
import { serialize } from "@/lib/action-utils";

interface PaginateOptions<T> {
  model: Model<T>;
  filter: FilterQuery<T>;
  params: ListParams;
  searchFields?: string[];
  defaultSort?: Record<string, 1 | -1>;
  populate?: { path: string; select?: string }[];
}

export async function paginate<T>({
  model,
  filter,
  params,
  searchFields = [],
  defaultSort = { createdAt: -1 },
  populate = [],
}: PaginateOptions<T>): Promise<Paginated<T>> {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Math.min(100, Number(params.pageSize) || PAGE_SIZE));

  const query: FilterQuery<T> = { ...filter };

  if (params.search && searchFields.length) {
    const rx = new RegExp(escapeRegex(String(params.search)), "i");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (query as any).$or = searchFields.map((f) => ({ [f]: rx }));
  }

  let sort: Record<string, 1 | -1> = defaultSort;
  if (params.sort) {
    sort = { [params.sort]: params.order === "asc" ? 1 : -1 };
  }

  const [rowsRaw, total] = await Promise.all([
    (() => {
      let q = model
        .find(query)
        .sort(sort)
        .skip((page - 1) * pageSize)
        .limit(pageSize);
      for (const p of populate) q = q.populate(p.path, p.select);
      return q.lean();
    })(),
    model.countDocuments(query),
  ]);

  return {
    rows: serialize(rowsRaw) as T[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
