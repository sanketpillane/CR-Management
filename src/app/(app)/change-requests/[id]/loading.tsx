import { Skeleton } from "@/components/ui/skeleton";

export default function CrDetailLoading() {
  return (
    <div>
      <Skeleton className="mb-3 h-4 w-24" />
      <div className="card mb-6 p-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-2 h-6 w-2/3" />
        <div className="mt-3 flex gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
      <div className="mb-4 flex gap-2">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-8 w-24" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
