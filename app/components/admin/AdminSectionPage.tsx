import { redirect } from "next/navigation";
import AdminDashboardClient, {
  type AdminSection,
} from "../AdminDashboardClient";
import { logoutAdminAction } from "../../actions/authActions";
import { getAdminSession } from "../../lib/adminAuth";
import { getAdminWorkspaceData } from "../../lib/adminData";

export default async function AdminSectionPage({
  section,
}: {
  section: AdminSection;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const data = await getAdminWorkspaceData();

  return (
    <AdminDashboardClient
      section={section}
      currentAdmin={{ userId: session.userId, email: session.email }}
      initialReviews={data.reviews}
      initialProjects={data.projects}
      initialInquiries={data.inquiries}
      initialAdminUsers={data.adminUsers}
      initialServicesConfig={data.servicesConfig}
      initialServiceSlides={data.serviceSlides}
      initialSiteSettings={data.homeContent.site}
      initialHero={data.homeContent.hero}
      initialHeroSlides={data.homeContent.heroSlides}
      initialTechnologies={data.homeContent.technologies}
      initialAbout={data.aboutPage}
      initialContactConfig={data.contactConfig}
      initialPageSeo={data.pageSeo}
      initialBlogPosts={data.blogPosts}
      initialBlogCategories={data.blogCategories}
      dbConnected={data.dbConnected}
      dbError={data.dbError}
      logoutAction={logoutAdminAction}
    />
  );
}
