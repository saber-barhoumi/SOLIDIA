import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { landingFor, useAuth } from "@/auth/AuthContext";
import { ApiError } from "@/lib/apiClient";

const LoginPage = () => {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  // Déjà connecté : inutile de repasser par le formulaire.
  if (!loading && user) return <Navigate to={landingFor(user)} replace />;

  const destination = (location.state as { from?: string } | null)?.from;

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    setErreur(null);
    setEnvoi(true);

    try {
      const connecte = await login({ email, password: motDePasse });

      // Priorité à la page que l'utilisateur tentait d'atteindre ;
      // à défaut, la destination correspondant à son rôle.
      navigate(destination ?? landingFor(connecte), { replace: true });
    } catch (err) {
      setErreur(
        err instanceof ApiError
          ? err.message
          : "Connexion impossible. Vérifiez que le serveur est démarré.",
      );
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Accédez à vos contrats, vos sinistres et vos documents."
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link to="/inscription" className="text-brand-500 font-medium hover:underline">
            Créer un compte
          </Link>
        </>
      }
    >
      <form onSubmit={soumettre} className="flex flex-col gap-5" noValidate>
        <div>
          <label htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.tn"
          />
        </div>

        <div>
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {erreur && (
          <p
            role="alert"
            className="text-sm text-clay-400 bg-clay-500/10 border border-clay-500/30 rounded-lg px-4 py-3"
          >
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={envoi}
          className="w-full py-3.5 rounded-lg bg-clay-500 text-white font-semibold shadow-card
            hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
            disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300"
        >
          {envoi ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
