import { Routes, Route } from "react-router-dom";
import HomePage from "@/routes/HomePage";
import ServiceDetailPage from "@/routes/ServiceDetailPage";
import NotFoundPage from "@/routes/NotFoundPage";
import LoginPage from "@/routes/auth/LoginPage";
import RegisterPage from "@/routes/auth/RegisterPage";
import AccessDeniedPage from "@/routes/auth/AccessDeniedPage";
import AccountLayout from "@/routes/account/AccountLayout";
import AccountHome from "@/routes/account/AccountHome";
import AccountContracts from "@/routes/account/AccountContracts";
import AccountAttestation from "@/routes/account/AccountAttestation";
import AccountClaims from "@/routes/account/AccountClaims";
import AccountDocuments from "@/routes/account/AccountDocuments";
import AccountPayments from "@/routes/account/AccountPayments";
import AccountProfile from "@/routes/account/AccountProfile";
import AccountSecurity from "@/routes/account/AccountSecurity";
import AccountNotifications from "@/routes/account/AccountNotifications";
import AccountHelp from "@/routes/account/AccountHelp";
import AdminLayout from "@/routes/admin/AdminLayout";
import AdminDashboard from "@/routes/admin/AdminDashboard";
import AdminUsers from "@/routes/admin/AdminUsers";
import AdminModulePending from "@/routes/admin/AdminModulePending";
import RequireRole from "@/auth/RequireRole";
import { adminModules } from "@/data/adminModules";

/** Modules du back office qui attendent encore leur microservice. */
const modulesEnAttente = adminModules.filter(
  (m) => m.status === "a-venir" && m.path !== "/admin",
);

const App = () => (
  <Routes>
    {/* Front Office public */}
    <Route path="/" element={<HomePage />} />
    <Route path="/service/:serviceId" element={<ServiceDetailPage />} />

    {/* Authentification */}
    <Route path="/connexion" element={<LoginPage />} />
    <Route path="/inscription" element={<RegisterPage />} />
    <Route path="/acces-refuse" element={<AccessDeniedPage />} />

    {/* Espace personnel — authentification suffisante, sans rôle
        particulier : c'est la destination par défaut après connexion. */}
    <Route
      path="/espace-client"
      element={
        <RequireRole>
          <AccountLayout />
        </RequireRole>
      }
    >
      <Route index element={<AccountHome />} />
      <Route path="contrats" element={<AccountContracts />} />
      <Route path="attestation" element={<AccountAttestation />} />
      <Route path="sinistres" element={<AccountClaims />} />
      <Route path="documents" element={<AccountDocuments />} />
      <Route path="paiements" element={<AccountPayments />} />
      <Route path="profil" element={<AccountProfile />} />
      <Route path="notifications" element={<AccountNotifications />} />
      <Route path="securite" element={<AccountSecurity />} />
      <Route path="aide" element={<AccountHelp />} />

      {/* Sous-route inconnue : on reste dans l'espace client plutôt que
          d'éjecter l'utilisateur vers le site public. */}
      <Route path="*" element={<AccountHome />} />
    </Route>

    {/* Back Office — la garde ne fait que masquer l'interface.
        L'autorisation réelle est appliquée côté .NET par la politique
        AdminOnly sur AdminUsersController. */}
    <Route
      path="/admin"
      element={
        <RequireRole roles={["Admin"]}>
          <AdminLayout />
        </RequireRole>
      }
    >
      <Route index element={<AdminDashboard />} />
      <Route path="utilisateurs" element={<AdminUsers />} />

      {modulesEnAttente.map((module) => (
        <Route
          key={module.id}
          path={module.path.replace("/admin/", "")}
          element={<AdminModulePending />}
        />
      ))}

      {/* Sous-route inconnue du back office : on reste dans le back
          office plutôt que d'éjecter l'administrateur vers le site. */}
      <Route path="*" element={<AdminModulePending />} />
    </Route>

    {/* 404 explicite, plutôt qu'une redirection silencieuse vers l'accueil. */}
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default App;
