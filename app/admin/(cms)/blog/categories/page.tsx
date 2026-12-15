import { Suspense } from "react";
import AdminSectionPage from "../../../../components/admin/AdminSectionPage";

export default function AdminBlogCategoriesRoute() {
  return (
    <Suspense fallback={<div className="text-sm text-zinc-400">Loading...</div>}>
      <AdminSectionPage section="blog-categories" />
    </Suspense>
  );
}
