import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { landingFor, useAuth } from "@/auth/AuthContext";
import { ApiError } from "@/lib/apiClient";
import type { RegisterPayload } from "@/types/auth";

const VIDE: RegisterPayload = {
  email: "",
  password: "",
  fullName: "",
  phoneNumber: "",
  preferredLanguage: "fr",
};

/** Reflète les règles de AuthService.ValidateRegistration côté .NET. */
function verifier(form: RegisterPayload, confirmation: string): string | null {
  if (form.fullName.trim().length < 3) return "Indiquez votre nom complet.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(form.email)) return "Adresse e-mail invalide.";
  if ((form.phoneNumber.match(/\d/g)?.length ?? 0) < 8) return "Numéro de téléphone invalide.";
  if (form.password.length < 8) return "Le mot de passe doit faire au moins 8 caractères.";
  if (!/[a-zA-Z]/.test(form.password) || !/\d/.test(form.password))
    return "Le mot de passe doit mêler lettres et chiffres.";
  if (form.password !== confirmation) return "Les deux mots de passe ne correspondent pas.";
  return null;
}

const RegisterPage = () => {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<RegisterPayload>(VIDE);
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  if (!loading && user) return <Navigate to={landingFor(user)} replace />;

  const modifier = (champ: keyof RegisterPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [champ]: e.target.value }));

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();

    // Contrôle local d'abord : évite un aller-retour réseau pour une
    // faute de saisie, sans jamais remplacer la validation serveur.
    const probleme = verifier(form, confirmation);
    if (probleme) {
      setErreur(probleme);
      return;
    }

    setErreur(null);
    setEnvoi(true);

    try {
      const cree = await register(form);
      navigate(landingFor(cree), { replace: true });
    } catch (err) {
      setErreur(
        err instanceof ApiError
          ? err.message
          : "Inscription impossible. Vérifiez que le serveur est démarré.",
      );
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Quelques informations, et vous pourrez assurer votre véhicule en ligne."
      footer={
        <>
          Vous avez déjà un compte ?{" "}
          <Link to="/connexion" className="text-brand-500 font-medium hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={soumettre} className="flex flex-col gap-5" noValidate>
        <div>
          <label htmlFor="fullName">Nom et prénom</label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={modifier("fullName")}
            placeholder="Amine Ben Salah"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email">Adresse e-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={modifier("email")}
              placeholder="vous@exemple.tn"
            />
          </div>

          <div>
            <label htmlFor="phoneNumber">Téléphone</label>
            <input
              id="phoneNumber"
              type="tel"
              autoComplete="tel"
              required
              value={form.phoneNumber}
              onChange={modifier("phoneNumber")}
              placeholder="+216 20 000 000"
            />
          </div>
        </div>

        <div>
          <label htmlFor="preferredLanguage">Langue des documents</label>
          <select
            id="preferredLanguage"
            value={form.preferredLanguage}
            onChange={modifier("preferredLanguage")}
          >
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={modifier("password")}
              placeholder="8 caractères minimum"
            />
          </div>

          <div>
            <label htmlFor="confirm">Confirmation</label>
            <input
              id="confirm"
              type="password"
              autoComplete="new-password"
              required
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="Répétez le mot de passe"
            />
          </div>
        </div>

        <p className="text-paper-faint text-xs leading-relaxed">
          Au moins 8 caractères, mêlant lettres et chiffres. Vos données sont
          traitées conformément à la loi n° 2004-63 sur la protection des
          données personnelles.
        </p>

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
          {envoi ? "Création du compte…" : "Créer mon compte"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
