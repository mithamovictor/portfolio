import { FC } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import HomePage from '@/pages/HomePage';
import ProjectsPage from '@/pages/ProjectsPage';
import PostsPage from '@/pages/PostsPage';
import PostDetailPage from '@/pages/PostDetailPage';
import ContactPage from '@/pages/ContactPage';
import DownloadPage from '@/pages/DownloadPage';
import MessageThreadPage from '@/pages/MessageThreadPage';
import NotFoundPage from '@/pages/NotFoundPage';
import PortalLoginPage from '@/pages/portal/LoginPage';
import PortalLayout from '@/pages/portal/PortalLayout';
import OverviewPage from '@/pages/portal/OverviewPage';
import ContentPage from '@/pages/portal/ContentPage';
import ProjectsAdminPage from '@/pages/portal/ProjectsPage';
import MessagesPage from '@/pages/portal/MessagesPage';
import DownloadsPage from '@/pages/portal/DownloadsPage';
import ProfilePage from '@/pages/portal/ProfilePage';

/**
 * Route table — public site under the shared Layout (header/footer),
 * portal login standalone, portal dashboard behind the auth guard.
 * /portfolio was renamed to /projects — keep old links working.
 */
const App: FC = () => (
  <Routes>
    <Route path="/portfolio" element={<Navigate to="/projects" replace />} />

    {/* Public site */}
    <Route element={<Layout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/posts" element={<PostsPage />} />
      <Route path="/posts/:id" element={<PostDetailPage />} />
      <Route path="/blogs" element={<Navigate to="/posts" replace />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/download" element={<DownloadPage />} />
      <Route path="/message/:token" element={<MessageThreadPage />} />
    </Route>

    {/* Portal — login is public; everything else is guarded */}
    <Route path="/portal/login" element={<PortalLoginPage />} />
    <Route path="/portal" element={<PortalLayout />}>
      <Route index element={<OverviewPage />} />
      <Route path="content" element={<ContentPage />} />
      <Route path="projects" element={<ProjectsAdminPage />} />
      <Route path="messages" element={<MessagesPage />} />
      <Route path="downloads" element={<DownloadsPage />} />
      <Route path="profile" element={<ProfilePage />} />
    </Route>

    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default App;
