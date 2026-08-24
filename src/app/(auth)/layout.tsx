import { GitPullRequestArrow } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <GitPullRequestArrow className="h-7 w-7 text-indigo-600" />
          <span className="text-lg font-semibold text-slate-900">CR Tracker</span>
        </div>
        <div className="card p-6">{children}</div>
      </div>
    </div>
  );
}
