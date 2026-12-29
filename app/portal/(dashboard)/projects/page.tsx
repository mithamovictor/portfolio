import { FC } from 'react';
import connectDB from '@/lib/db';
import { Project, IProject } from '@/lib/models';
import ProjectsManager from '@/app/portal/(dashboard)/projects/ProjectsManager';

/**
 * Server wrapper — loads all projects for the manager.
 */
const ProjectsPage: FC = async () => {
  let projects: IProject[] = [];
  try {
    await connectDB();
    projects = await Project.find({}).sort({ order: 1 }).lean<IProject[]>();
  } catch (e) {
    console.error('Projects page error:', e);
  }
  return <ProjectsManager projects={projects} />;
};

export default ProjectsPage;
