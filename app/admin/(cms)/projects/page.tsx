import { Suspense } from "react";
import AdminSectionPage from "../../../components/admin/AdminSectionPage";

export default function AdminProjectsRoute() {
  return (
    <Suspense fallback={<div className="text-sm text-zinc-400">Loading...</div>}>
      <AdminSectionPage section="projects" />
    </Suspense>
  );
}
