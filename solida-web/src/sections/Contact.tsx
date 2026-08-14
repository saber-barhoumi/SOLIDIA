import { useState, type ChangeEvent, type FormEvent } from "react";
import SectionTitle from "@/components/ui/SectionTitle";
import BrandLogo from "@/components/ui/BrandLogo";
import { siteMeta } from "@/data/navigation";
import type { ContactFormData, SubmitState } from "@/types";

const EMPTY_FORM: ContactFormData = {
  fullName: "",
  email: "",
  phone: "",
  subject: "devis",
  message: "",
};

const SUBJECTS = [
  { value: "devis", label: "Demander un devis" },
  { value: "sinistre", label: "Déclarer un sinistre" },
  { value: "contrat", label: "Question sur mon contrat" },
  { value: "autre", label: "Autre demande" },
];

const Contact = () => {
  const [form, setForm] = useState<ContactFormData>(EMPTY_FORM);
  const [state, setState] = useState<SubmitState>("idle");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("sending");

    try {
      // Part vers l'API Gateway .NET, qui relaie au microservice
      // Notifications. En dev, Vite proxifie /api (voir vite.config.ts).
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) throw new Error(`Réponse ${response.status}`);

      setForm(EMPTY_FORM);
      setState("sent");
    } catch (error) {
      console.error("Envoi du message impossible :", error);
      setState("error");
    }
  };

  return (
    <section id="contact" className="flex-center section-padding">
      <div className="w-full h-full md:px-10 px-2">
        <SectionTitle
          eyebrow="Une question, un devis, un sinistre"
          title="Parlons de votre véhicule"
        />

        <div className="grid-12-cols md:mt-16">
          <div className="xl:col-span-5">
            <div className="flex-center card-border rounded-2xl p-5 md:p-10">
              <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
                <div>
                  <label htmlFor="fullName">Nom et prénom</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Amine Ben Salah"
                    required
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email">E-mail</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="vous@exemple.tn"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="phone">Téléphone</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+216 20 000 000"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject">Votre demande</label>
                  <select
                    id="subject"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="message">Votre message</label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Marque, modèle et année du véhicule, usage, formule souhaitée…"
                    rows={5}
                    required
                  />
                </div>

                <button type="submit" disabled={state === "sending"} className="w-full md:w-auto">
                  <div className="cta-button group">
                    <div className="bg-circle" />
                    <p className="text">
                      {state === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}
                    </p>
                    <div className="arrow-wrapper">
                      <img src="/icons/arrow-right.svg" alt="" aria-hidden="true" />
                    </div>
                  </div>
                </button>

                {state === "sent" && (
                  <p role="status" className="text-sage-400 text-sm">
                    Message envoyé. Un conseiller vous rappelle sous 24 heures ouvrées.
                  </p>
                )}

                {state === "error" && (
                  <p role="alert" className="text-clay-400 text-sm">
                    L'envoi n'a pas abouti. Réessayez, ou appelez-nous au {siteMeta.phone}.
                  </p>
                )}
              </form>
            </div>
          </div>

          <div className="xl:col-span-7 min-h-96 flex flex-col gap-6">
            {/* Panneau décoratif en 2D. Il remplace une huitième scène 3D
                qui montrait un bureau — hors sujet, et un contexte WebGL
                de plus à faire tourner pendant tout le défilement. */}
            <div className="flex-1 min-h-72 rounded-3xl overflow-hidden relative bg-ink-700 border border-ink-500">
              <img
                src="/illustrations/hero-bg.svg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-60"
              />

              <div className="relative z-10 h-full flex flex-col justify-between p-8 md:p-10">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="text-paper text-2xl">
                    <BrandLogo />
                  </div>
                  {/* whitespace-normal annule le text-nowrap de .hero-badge :
                      sur un écran étroit, la mention débordait du panneau. */}
                  <span className="hero-badge text-paper-muted text-xs whitespace-normal">
                    Réponse sous 24 h ouvrées
                  </span>
                </div>

                <div className="max-w-md">
                  <p className="font-display text-2xl md:text-3xl font-semibold mb-3">
                    Un conseiller, pas un formulaire perdu
                  </p>
                  <p className="text-paper-muted">
                    Chaque demande est reprise par une personne. Pour un sinistre
                    en cours, l'assistance téléphonique répond en continu, y
                    compris le week-end.
                  </p>
                </div>

                <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-ink-500/70">
                  {[
                    ["Devis", "8 min"],
                    ["Constat", "15 min"],
                    ["Expertise", "48 h"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-paper-faint text-xs uppercase tracking-wider">
                        {label}
                      </dt>
                      <dd className="text-paper font-display text-xl font-semibold tabular">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {[
                ["Téléphone", siteMeta.phone],
                ["E-mail", siteMeta.email],
                ["Assistance", siteMeta.hours],
              ].map(([label, value]) => (
                <div key={label} className="card-border rounded-2xl p-5">
                  <p className="text-paper-faint text-xs uppercase tracking-wider mb-1">
                    {label}
                  </p>
                  <p className="text-paper text-sm">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
