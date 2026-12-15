import { getShowcaseProjects } from "../../lib/projects";
import ProjectsCarousel from "./ProjectsCarousel";

export default async function ProjectsSection() {
  const projects = await getShowcaseProjects();
  if (projects.length === 0) {
    return null;
  }
  return <ProjectsCarousel projects={projects} />;
}
