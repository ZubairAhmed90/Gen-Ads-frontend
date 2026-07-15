import { lazy, ReactNode, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PageLoadingSpinner } from "./components/shared/PageLoadingSpinner";

const DashboardLayout = lazy(() =>
  import("./components/layout/DashboardLayout").then((m) => ({ default: m.DashboardLayout }))
);
const DashboardPage = lazy(() => import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const ForgotPassword = lazy(() =>
  import("./pages/ForgotPassword").then((m) => ({ default: m.ForgotPassword }))
);
const Login = lazy(() => import("./pages/Login").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("./pages/Register").then((m) => ({ default: m.Register })));
const ResetPassword = lazy(() =>
  import("./pages/ResetPassword").then((m) => ({ default: m.ResetPassword }))
);
const CRMPage = lazy(() => import("./pages/crm/CRMPage").then((m) => ({ default: m.CRMPage })));
const ContactsPage = lazy(() => import("./pages/crm/ContactsPage").then((m) => ({ default: m.ContactsPage })));
const BroadcastsPage = lazy(() =>
  import("./pages/crm/BroadcastsPage").then((m) => ({ default: m.BroadcastsPage }))
);
const ChatbotPage = lazy(() => import("./pages/crm/ChatbotPage").then((m) => ({ default: m.ChatbotPage })));
const PostAIPage = lazy(() => import("./pages/post-ai/PostAIPage").then((m) => ({ default: m.PostAIPage })));
const ContentCalendarPage = lazy(() =>
  import("./pages/post-ai/ContentCalendarPage").then((m) => ({ default: m.ContentCalendarPage }))
);
const CreatePostPage = lazy(() =>
  import("./pages/post-ai/CreatePostPage").then((m) => ({ default: m.CreatePostPage }))
);
const AnalyticsPage = lazy(() =>
  import("./pages/post-ai/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage }))
);
const AccountsPage = lazy(() => import("./pages/post-ai/AccountsPage").then((m) => ({ default: m.AccountsPage })));
const AdsStudioPage = lazy(() =>
  import("./pages/post-ai/AdsStudioPage").then((m) => ({ default: m.AdsStudioPage }))
);
const BillingPage = lazy(() => import("./pages/billing/BillingPage").then((m) => ({ default: m.BillingPage })));
const DeveloperPage = lazy(() =>
  import("./pages/developer/DeveloperPage").then((m) => ({ default: m.DeveloperPage }))
);
const ApiKeysPage = lazy(() =>
  import("./pages/developer/ApiKeysPage").then((m) => ({ default: m.ApiKeysPage }))
);
const WebhooksPage = lazy(() =>
  import("./pages/developer/WebhooksPage").then((m) => ({ default: m.WebhooksPage }))
);
const UsagePage = lazy(() => import("./pages/developer/UsagePage").then((m) => ({ default: m.UsagePage })));
const DocsPage = lazy(() => import("./pages/developer/DocsPage").then((m) => ({ default: m.DocsPage })));
const PlanPage = lazy(() => import("./pages/billing/PlanPage").then((m) => ({ default: m.PlanPage })));
const CreditsPage = lazy(() => import("./pages/billing/CreditsPage").then((m) => ({ default: m.CreditsPage })));
const InvoicesPage = lazy(() => import("./pages/billing/InvoicesPage").then((m) => ({ default: m.InvoicesPage })));
const PaymentMethodsPage = lazy(() =>
  import("./pages/billing/PaymentMethodsPage").then((m) => ({ default: m.PaymentMethodsPage }))
);
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const NotificationsPage = lazy(() =>
  import("./pages/NotificationsPage").then((m) => ({ default: m.NotificationsPage }))
);
const AISettingsPage = lazy(() =>
  import("./pages/settings/AISettingsPage").then((m) => ({ default: m.AISettingsPage }))
);
const AdminLoginPage = lazy(() =>
  import("./pages/admin/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage }))
);
const AdminProtectedRoute = lazy(() =>
  import("./components/AdminProtectedRoute").then((m) => ({ default: m.AdminProtectedRoute }))
);
const AdminLayout = lazy(() =>
  import("./components/layout/AdminLayout").then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage }))
);
const TenantsPage = lazy(() => import("./pages/admin/TenantsPage").then((m) => ({ default: m.TenantsPage })));
const TenantDetailPage = lazy(() =>
  import("./pages/admin/TenantDetailPage").then((m) => ({ default: m.TenantDetailPage }))
);
const RevenuePage = lazy(() => import("./pages/admin/RevenuePage").then((m) => ({ default: m.RevenuePage })));
const AICostsPage = lazy(() => import("./pages/admin/AICostsPage").then((m) => ({ default: m.AICostsPage })));
const FeatureFlagsPage = lazy(() =>
  import("./pages/admin/FeatureFlagsPage").then((m) => ({ default: m.FeatureFlagsPage }))
);
const AuditLogPage = lazy(() => import("./pages/admin/AuditLogPage").then((m) => ({ default: m.AuditLogPage })));

function routeElement(node: ReactNode) {
  return <Suspense fallback={<PageLoadingSpinner fullscreen={false} />}>{node}</Suspense>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={routeElement(<Login />)} />
          <Route path="/register" element={routeElement(<Register />)} />
          <Route path="/forgot-password" element={routeElement(<ForgotPassword />)} />
          <Route path="/reset-password" element={routeElement(<ResetPassword />)} />
          <Route path="/admin/login" element={routeElement(<AdminLoginPage />)} />
          <Route element={routeElement(<AdminProtectedRoute />)}>
            <Route path="/admin" element={routeElement(<AdminLayout />)}>
              <Route path="dashboard" element={routeElement(<AdminDashboardPage />)} />
              <Route path="tenants" element={routeElement(<TenantsPage />)} />
              <Route path="tenants/:id" element={routeElement(<TenantDetailPage />)} />
              <Route path="revenue" element={routeElement(<RevenuePage />)} />
              <Route path="ai-costs" element={routeElement(<AICostsPage />)} />
              <Route path="feature-flags" element={routeElement(<FeatureFlagsPage />)} />
              <Route path="audit-log" element={routeElement(<AuditLogPage />)} />
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Route>
          <Route element={routeElement(<ProtectedRoute />)}>
            <Route element={routeElement(<DashboardLayout />)}>
              <Route path="/dashboard" element={routeElement(<DashboardPage />)} />
              <Route path="/crm" element={routeElement(<CRMPage />)} />
              <Route path="/crm/contacts" element={routeElement(<ContactsPage />)} />
              <Route path="/crm/broadcasts" element={routeElement(<BroadcastsPage />)} />
              <Route path="/crm/chatbot" element={routeElement(<ChatbotPage />)} />
              <Route path="/post-ai" element={routeElement(<PostAIPage />)}>
                <Route index element={<Navigate to="/post-ai/calendar" replace />} />
                <Route path="calendar" element={routeElement(<ContentCalendarPage />)} />
                <Route path="create" element={routeElement(<CreatePostPage />)} />
                <Route path="ads" element={routeElement(<AdsStudioPage />)} />
                <Route path="analytics" element={routeElement(<AnalyticsPage />)} />
                <Route path="accounts" element={routeElement(<AccountsPage />)} />
              </Route>
              <Route path="/billing" element={routeElement(<BillingPage />)}>
                <Route index element={<Navigate to="/billing/plan" replace />} />
                <Route path="plan" element={routeElement(<PlanPage />)} />
                <Route path="credits" element={routeElement(<CreditsPage />)} />
                <Route path="invoices" element={routeElement(<InvoicesPage />)} />
                <Route path="payment-methods" element={routeElement(<PaymentMethodsPage />)} />
              </Route>
              <Route path="/developer" element={routeElement(<DeveloperPage />)}>
                <Route index element={<Navigate to="/developer/keys" replace />} />
                <Route path="keys" element={routeElement(<ApiKeysPage />)} />
                <Route path="webhooks" element={routeElement(<WebhooksPage />)} />
                <Route path="usage" element={routeElement(<UsagePage />)} />
                <Route path="docs" element={routeElement(<DocsPage />)} />
              </Route>
              <Route path="/settings" element={routeElement(<SettingsPage />)} />
              <Route path="/settings/ai" element={routeElement(<AISettingsPage />)} />
              <Route path="/notifications" element={routeElement(<NotificationsPage />)} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
