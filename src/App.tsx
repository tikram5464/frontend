import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation, useParams, Outlet } from 'react-router-dom';
import { useAppState, AppStateProvider } from './shared/context/AppState';
import { Lesson, Exam, ExamSubmission } from './shared/types';
import { Settings as DevIcon, RefreshCw, X } from 'lucide-react';
import { getSubdomain } from './shared/services/api';

// Level 0 imports (Admin)
import AdminDashboardLayout from './apps/admin-dashboard/AdminDashboardLayout';
import AdminHome from './apps/admin-dashboard/dashboard/AdminHome';
import TeachersManager from './apps/admin-dashboard/teachers/TeachersManager';
import GlobalStudentsManager from './apps/admin-dashboard/students/GlobalStudentsManager';
import AffiliatesDashboard from './apps/admin-dashboard/affiliates/AffiliatesDashboard';
import AffiliatesManager from './apps/admin-dashboard/affiliates/AffiliatesManager';
import PayoutsManager from './apps/admin-dashboard/affiliates/PayoutsManager';

// Level 1 imports (Public & Onboarding)
import LandingPage from './apps/public-site/landing/LandingPage';
import OnboardingWizard from './apps/public-site/onboarding/OnboardingWizard';
import TeacherLandingPage from './apps/public-site/landing/TeacherLandingPage';
import AuthFlow from './apps/public-site/auth/AuthFlow';

// Level 2 imports (Teacher)
import TeacherDashboardLayout from './apps/teacher-dashboard/TeacherDashboardLayout';
import DashboardHome from './apps/teacher-dashboard/dashboard/DashboardHome';
import ContentManager from './apps/teacher-dashboard/content/ContentManager';
import QuestionBank from './apps/teacher-dashboard/question-bank/QuestionBank';
import ExamsManager from './apps/teacher-dashboard/exams/ExamsManager';
import StudentsManager from './apps/teacher-dashboard/students/StudentsManager';
import ActivationManager from './apps/teacher-dashboard/activation/ActivationManager';
import CalendarView from './apps/teacher-dashboard/calendar/CalendarView';
import FinanceDashboard from './apps/teacher-dashboard/finance/FinanceDashboard';
import AnalyticsDashboard from './apps/teacher-dashboard/analytics/AnalyticsDashboard';
import SettingsPanel from './apps/teacher-dashboard/settings/SettingsPanel';

// Level 3 imports (Student Portal)
import StudentPortalLayout from './apps/teacher-dashboard/student-portal/StudentPortalLayout';
import StudentDashboard from './apps/teacher-dashboard/student-portal/dashboard/StudentDashboard';
import LessonViewer from './apps/teacher-dashboard/student-portal/lesson/LessonViewer';
import ExamTaker from './apps/teacher-dashboard/student-portal/exam/ExamTaker';
import ExamResults from './apps/teacher-dashboard/student-portal/results/ExamResults';

// Affiliate imports
import AffiliatePortalLayout from './apps/affiliate-portal/AffiliatePortalLayout';
import AffiliateDashboard from './apps/affiliate-portal/AffiliateDashboard';
import ReferralLinks from './apps/affiliate-portal/ReferralLinks';
import EarningsPayouts from './apps/affiliate-portal/EarningsPayouts';
import MarketingAssets from './apps/affiliate-portal/MarketingAssets';

// Layout Wrappers
function AdminDashboardWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathParts = location.pathname.split('/');
  const activeTab = pathParts[2] || 'dashboard';

  const handleTabChange = (tab: string) => {
    if (tab === 'dashboard') navigate('/admin');
    else navigate(`/admin/${tab}`);
  };

  return (
    <AdminDashboardLayout activeTab={activeTab} setActiveTab={handleTabChange}>
      <Outlet />
    </AdminDashboardLayout>
  );
}

function TeacherDashboardWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathParts = location.pathname.split('/');
  const activeTab = pathParts[2] || 'dashboard';

  const handleTabChange = (tab: string) => {
    if (tab === 'dashboard') navigate('/dashboard');
    else navigate(`/dashboard/${tab}`);
  };

  return (
    <TeacherDashboardLayout activeTab={activeTab} setActiveTab={handleTabChange}>
      <Outlet />
    </TeacherDashboardLayout>
  );
}

function StudentPortalWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathParts = location.pathname.split('/');
  const activeTab = pathParts[2] || 'dashboard';

  const handleTabChange = (tab: string) => {
    if (tab === 'dashboard') navigate('/portal');
    else navigate(`/portal/${tab}`);
  };

  return (
    <StudentPortalLayout activeTab={activeTab} setActiveTab={handleTabChange}>
      <Outlet />
    </StudentPortalLayout>
  );
}

function LessonViewerWrapper() {
  const { id } = useParams<{ id: string }>();
  const { lessons } = useAppState();
  const navigate = useNavigate();
  const lesson = lessons.find(l => l.id === id);

  if (!lesson) return <div className="p-8 text-center text-red-500 font-bold">Lesson not found</div>;

  return <LessonViewer lesson={lesson} onBack={() => navigate('/portal')} />;
}

function ExamTakerWrapper() {
  const { id } = useParams<{ id: string }>();
  const { exams, addSubmission } = useAppState();
  const navigate = useNavigate();
  const exam = exams.find(e => e.id === id);

  if (!exam) return <div className="p-8 text-center text-red-500 font-bold">Exam not found</div>;

  const handleSubmit = (sub: ExamSubmission) => {
    addSubmission(sub);
    navigate(`/portal/exams/${exam.id}/results`, { state: { submission: sub } });
  };

  return <ExamTaker exam={exam} onSubmit={handleSubmit} />;
}

function ExamResultsWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const { submissions } = useAppState();
  const { id } = useParams<{ id: string }>();
  const submission = location.state?.submission || submissions.find(s => s.examId === id);

  return <ExamResults submission={submission} onNavigate={(tab) => navigate(`/portal/${tab}`)} />;
}

function AffiliatePortalWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathParts = location.pathname.split('/');
  const activeTab = pathParts[2] || 'dashboard';

  const handleTabChange = (tab: string) => {
    if (tab === 'dashboard') navigate('/affiliate');
    else navigate(`/affiliate/${tab}`);
  };

  return (
    <AffiliatePortalLayout activeTab={activeTab} setActiveTab={handleTabChange}>
      <Outlet />
    </AffiliatePortalLayout>
  );
}

// Protected Route Wrapper
function ProtectedRoute({ allowedRoles, children }: { allowedRoles: string[]; children?: React.ReactNode }) {
  const { currentRole } = useAppState();
  const token = localStorage.getItem('ab_token') || 'mock-token'; // Keep mock token for ease of prototype review

  if (!token) {
    const subdomain = getSubdomain();
    if (subdomain && subdomain !== 'admin' && subdomain !== 'affiliate') {
      return <Navigate to="/student/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(currentRole)) {
    return <Navigate to="/" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

function AppContent() {
  const { currentRole, setRole, currentLanguage, setLanguage } = useAppState();
  const [showDevPanel, setShowDevPanel] = useState(true);
  const navigate = useNavigate();

  const handleResetData = () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('ab_')) keysToRemove.push(key);
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    window.location.reload();
  };

  const subdomain = getSubdomain();
  const isTenant = subdomain !== null && subdomain !== 'admin' && subdomain !== 'affiliate' && subdomain !== 'affiliates';

  // Floating prototype switcher role helper
  const handleRoleJump = (role: typeof currentRole) => {
    setRole(role);
    if (role === 'visitor') navigate('/');
    else if (role === 'onboarding') navigate('/onboarding/1');
    else if (role === 'teacher') navigate('/dashboard');
    else if (role === 'student') navigate('/portal');
    else if (role === 'student-landing') navigate('/');
    else if (role === 'admin') navigate('/admin');
    else if (role === 'affiliate') navigate('/affiliate');
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      
      <Routes>
        {/* Branch based on subdomain context */}
        {isTenant ? (
          // Tenant Schema (e.g. ahmed-math.amalbila.com)
          <>
            <Route path="/" element={<TeacherLandingPage />} />
            <Route path="/student/login" element={<AuthFlow />} />
            <Route path="/student/register" element={<AuthFlow />} />
            
            {/* Student Portal (isolated D2 dashboard) */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/portal" element={<StudentPortalWrapper />}>
                <Route index element={<StudentDashboard onOpenLesson={(l) => navigate(`/portal/lessons/${l.id}`)} onOpenExam={(e) => navigate(`/portal/exams/${e.id}`)} onNavigate={(t) => navigate(`/portal/${t}`)} />} />
                <Route path="lessons" element={<StudentDashboard onOpenLesson={(l) => navigate(`/portal/lessons/${l.id}`)} onOpenExam={(e) => navigate(`/portal/exams/${e.id}`)} onNavigate={(t) => navigate(`/portal/${t}`)} />} />
                <Route path="lessons/:id" element={<LessonViewerWrapper />} />
                <Route path="exams/:id" element={<ExamTakerWrapper />} />
                <Route path="exams/:id/results" element={<ExamResultsWrapper />} />
              </Route>
            </Route>

            {/* Teacher Dashboard access via subdomain */}
            <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
              <Route path="/dashboard" element={<TeacherDashboardWrapper />}>
                <Route index element={<DashboardHome onNavigate={(t) => navigate(`/dashboard/${t}`)} />} />
                <Route path="content" element={<ContentManager />} />
                <Route path="question-bank" element={<QuestionBank />} />
                <Route path="exams" element={<ExamsManager />} />
                <Route path="students" element={<StudentsManager />} />
                <Route path="activation" element={<ActivationManager />} />
                <Route path="calendar" element={<CalendarView />} />
                <Route path="finance" element={<FinanceDashboard />} />
                <Route path="analytics" element={<AnalyticsDashboard />} />
                <Route path="settings" element={<SettingsPanel />} />
              </Route>
            </Route>
          </>
        ) : subdomain === 'admin' ? (
          // Platform Admin Schema (admin.amalbila.com)
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/" element={<Navigate to="/admin" replace />} />
            <Route path="/admin" element={<AdminDashboardWrapper />}>
              <Route index element={<AdminHome onNavigate={(t) => navigate(`/admin/${t}`)} />} />
              <Route path="teachers" element={<TeachersManager />} />
              <Route path="students" element={<GlobalStudentsManager />} />
              <Route path="affiliates" element={<AffiliatesDashboard />} />
              <Route path="affiliates-list" element={<AffiliatesManager />} />
              <Route path="affiliates-payouts" element={<PayoutsManager />} />
            </Route>
          </Route>
        ) : subdomain === 'affiliate' || subdomain === 'affiliates' ? (
          // Affiliate Platform Schema (affiliates.amalbila.com)
          <Route element={<ProtectedRoute allowedRoles={['affiliate']} />}>
            <Route path="/" element={<Navigate to="/affiliate" replace />} />
            <Route path="/affiliate" element={<AffiliatePortalWrapper />}>
              <Route index element={<AffiliateDashboard />} />
              <Route path="links" element={<ReferralLinks />} />
              <Route path="earnings" element={<EarningsPayouts />} />
              <Route path="marketing" element={<MarketingAssets />} />
            </Route>
          </Route>
        ) : (
          // Main Public Marketing Domain (amalbila.com)
          <>
            <Route path="/" element={currentRole === 'student-landing' ? <TeacherLandingPage /> : <LandingPage />} />
            <Route path="/login" element={<AuthFlow />} />
            <Route path="/register" element={<AuthFlow />} />
            <Route path="/verify-otp" element={<AuthFlow />} />
            <Route path="/forgot-password" element={<AuthFlow />} />
            <Route path="/onboarding/:step" element={<OnboardingWizard />} />

            {/* Fallback to allow preview switches directly from landing domain */}
            <Route path="/admin/*" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Routes>
                  <Route path="/" element={<AdminDashboardWrapper />}>
                    <Route index element={<AdminHome onNavigate={(t) => navigate(`/admin/${t}`)} />} />
                    <Route path="teachers" element={<TeachersManager />} />
                    <Route path="students" element={<GlobalStudentsManager />} />
                    <Route path="affiliates" element={<AffiliatesDashboard />} />
                    <Route path="affiliates-list" element={<AffiliatesManager />} />
                    <Route path="affiliates-payouts" element={<PayoutsManager />} />
                  </Route>
                </Routes>
              </ProtectedRoute>
            } />
            <Route path="/affiliate/*" element={
              <ProtectedRoute allowedRoles={['affiliate']}>
                <Routes>
                  <Route path="/" element={<AffiliatePortalWrapper />}>
                    <Route index element={<AffiliateDashboard />} />
                    <Route path="links" element={<ReferralLinks />} />
                    <Route path="earnings" element={<EarningsPayouts />} />
                    <Route path="marketing" element={<MarketingAssets />} />
                  </Route>
                </Routes>
              </ProtectedRoute>
            } />
            <Route path="/dashboard/*" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <Routes>
                  <Route path="/" element={<TeacherDashboardWrapper />}>
                    <Route index element={<DashboardHome onNavigate={(t) => navigate(`/dashboard/${t}`)} />} />
                    <Route path="content" element={<ContentManager />} />
                    <Route path="question-bank" element={<QuestionBank />} />
                    <Route path="exams" element={<ExamsManager />} />
                    <Route path="students" element={<StudentsManager />} />
                    <Route path="activation" element={<ActivationManager />} />
                    <Route path="calendar" element={<CalendarView />} />
                    <Route path="finance" element={<FinanceDashboard />} />
                    <Route path="analytics" element={<AnalyticsDashboard />} />
                    <Route path="settings" element={<SettingsPanel />} />
                  </Route>
                </Routes>
              </ProtectedRoute>
            } />
            <Route path="/portal/*" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Routes>
                  <Route path="/" element={<StudentPortalWrapper />}>
                    <Route index element={<StudentDashboard onOpenLesson={(l) => navigate(`/portal/lessons/${l.id}`)} onOpenExam={(e) => navigate(`/portal/exams/${e.id}`)} onNavigate={(t) => navigate(`/portal/${t}`)} />} />
                    <Route path="lessons" element={<StudentDashboard onOpenLesson={(l) => navigate(`/portal/lessons/${l.id}`)} onOpenExam={(e) => navigate(`/portal/exams/${e.id}`)} onNavigate={(t) => navigate(`/portal/${t}`)} />} />
                    <Route path="lessons/:id" element={<LessonViewerWrapper />} />
                    <Route path="exams/:id" element={<ExamTakerWrapper />} />
                    <Route path="exams/:id/results" element={<ExamResultsWrapper />} />
                  </Route>
                </Routes>
              </ProtectedRoute>
            } />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Floating Developer/Auditor control center (Prototype Switcher) */}
      <div className="fixed bottom-4 left-4 z-50">
        {showDevPanel ? (
          <div className="bg-slate-900 border border-slate-800 text-slate-300 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 max-w-xs text-xs text-left animate-slide-in">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-extrabold text-white flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                <DevIcon className="h-4 w-4 text-indigo-400" />
                <span>Prototype Controller</span>
              </span>
              <button 
                onClick={() => setShowDevPanel(false)}
                className="text-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Role switch list */}
            <div className="space-y-1.5">
              <span className="font-bold text-[9px] uppercase tracking-widest text-slate-500">Jump User Role</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button 
                  onClick={() => handleRoleJump('visitor')}
                  className={`px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'visitor' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Visitor Site
                </button>
                <button 
                  onClick={() => handleRoleJump('onboarding')}
                  className={`px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'onboarding' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Onboarding
                </button>
                <button 
                  onClick={() => handleRoleJump('teacher')}
                  className={`px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'teacher' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Teacher DB
                </button>
                <button 
                  onClick={() => handleRoleJump('student')}
                  className={`px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'student' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Student Portal
                </button>
                <button 
                  onClick={() => handleRoleJump('student-landing')}
                  className={`col-span-2 px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'student-landing' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Student Landing
                </button>
                <button 
                  onClick={() => handleRoleJump('admin')}
                  className={`col-span-2 px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'admin' ? 'bg-rose-600 border-rose-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Admin Platform
                </button>
                <button 
                  onClick={() => handleRoleJump('affiliate')}
                  className={`col-span-2 px-2 py-1.5 rounded-lg border font-bold text-center transition-colors ${
                    currentRole === 'affiliate' ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Affiliate Portal
                </button>
              </div>
            </div>

            {/* Language toggle selector */}
            <div className="space-y-1">
              <span className="font-bold text-[9px] uppercase tracking-widest text-slate-500">Toggle Language RTL</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded-lg border font-bold text-center transition-colors ${
                    currentLanguage === 'en' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  English (LTR)
                </button>
                <button 
                  onClick={() => setLanguage('ar')}
                  className={`px-2 py-1 rounded-lg border font-bold text-center transition-colors ${
                    currentLanguage === 'ar' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  العربية (RTL)
                </button>
              </div>
            </div>

            {/* Reset data */}
            <button
              onClick={handleResetData}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 border border-slate-700/60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset Mock Database</span>
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setShowDevPanel(true)}
            className="bg-slate-900 border border-slate-800 text-indigo-400 hover:text-white p-3 rounded-full shadow-2xl flex items-center justify-center"
            title="Open developer controller"
          >
            <DevIcon className="h-5 w-5 animate-spin" style={{ animationDuration: '6s' }} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <Router>
        <AppContent />
      </Router>
    </AppStateProvider>
  );
}
