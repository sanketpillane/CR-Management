import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function ChangeRequestsLoading() {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="mt-2 h-4 w-56" />
        </div>
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-6 w-20 rounded-full" />)}
      </div>
      <Skeleton className="mb-4 h-16 w-full rounded-xl" />
      <TableSkeleton rows={10} />
    </div>
  );
}
