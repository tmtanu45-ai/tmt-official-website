import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/layouts/Layout';
import { AdminLayout } from '@/admin/layouts/AdminLayout';
import { AdminProtectedRoute } from '@/admin/components/AdminProtectedRoute';
import { Home } from '@/pages/Home';
import { Videos } from '@/pages/Videos';
import { VideoDetail } from '@/pages/VideoDetail';
import { About } from '@/pages/About';
import { Projects } from '@/pages/Projects';
import { AIStudio } from '@/pages/AIStudio';
import { Contact } from '@/pages/Contact';
import { Feedback } from '@/pages/Feedback';
import { Updates } from '@/pages/Updates';
import { UpdatesConfirm } from '@/pages/UpdatesConfirm';
import { UpdatesPreferences } from '@/pages/UpdatesPreferences';
import { NotFound } from '@/pages/NotFound';
import { AdminLogin } from '@/admin/pages/AdminLogin';
import { AdminDashboard } from '@/admin/pages/AdminDashboard';
import { AdminVideos } from '@/admin/pages/AdminVideos';
import { AdminVideoForm } from '@/admin/pages/AdminVideoForm';
import { AdminCategories } from '@/admin/pages/AdminCategories';
import { AdminSubscribers } from '@/admin/pages/AdminSubscribers';
import { AdminCampaigns } from '@/admin/pages/AdminCampaigns';
import { AdminMessages } from '@/admin/pages/AdminMessages';
import { AdminFeedback } from '@/admin/pages/AdminFeedback';
import { AdminAnalytics } from '@/admin/pages/AdminAnalytics';
import { AdminContent } from '@/admin/pages/AdminContent';
import { AdminSettings } from '@/admin/pages/AdminSettings';
import { AdminAuditLogs } from '@/admin/pages/AdminAuditLogs';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/videos/:slug" element={<VideoDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/ai-studio" element={<AIStudio />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/updates" element={<Updates />} />
        <Route path="/updates/confirm" element={<UpdatesConfirm />} />
        <Route path="/updates/preferences" element={<UpdatesPreferences />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="videos" element={<AdminVideos />} />
          <Route path="videos/new" element={<AdminVideoForm />} />
          <Route path="videos/:id/edit" element={<AdminVideoForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="subscribers" element={<AdminSubscribers />} />
          <Route path="campaigns" element={<AdminCampaigns />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="audit-logs" element={<AdminAuditLogs />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
