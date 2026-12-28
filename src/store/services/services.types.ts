export const SortOrder = {
  ASC: "ASC",
  DESC: "DESC"
} as const;

export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

export type OmitPagination<T> = Omit<T, "page" | "limit">;

export type PaginationProps = {
  page?: number;
  limit?: number;
};

export type PaginationResponse = {
  pagination: {
    firstPage: number;
    lastPage: number;
    page: number;
    from: number;
    to: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
};

export type SortAndPaginationProps<T> = PaginationProps & {
  sortOrder?: SortOrder;
  sortBy?: T;
};

export type OptionProps = {
  id: number;
  name: string;
};

export type GetOptionsProps = PaginationResponse & {
  data: OptionProps[];
};
export interface SessionQueryArgs<Params> {
  sessionKey: string;
  params: Params;
}
