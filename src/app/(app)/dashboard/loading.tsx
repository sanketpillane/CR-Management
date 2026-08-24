import { Skeleton, KpiSkeletonGrid, ChartSkeletonRow } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div>
      <div className="mb-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <KpiSkeletonGrid />
      <div className="mt-6">
        <ChartSkeletonRow />
      </div>
    </div>
  );
}
