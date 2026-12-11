import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { apiEnvoyer, apiGet, apiSend } from "@/config/api"
import { estDev, seDeconnecter, useSession } from "@/config/auth"
import { SITE } from "@/config/site"

const carte = "rounded-xl border border-border-light bg-white"
const champ =
  "mt-1.5 w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-red/30"

function initiales(nom: string): string {
  return nom.split(/\s+/).filter(Boolean).map((mot) => mot[0]).join("").slice(0, 2).toUpperCase()
}

function InfoLigne({ libelle, valeur, mono = false }: { libelle: string; valeur: string; mono?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-light py-2.5 last:border-0">
      <span className="text-xs text-text-muted">{libelle}</span>
      <span className={`text-sm font-semibold text-text-primary ${mono ? "font-mono" : ""}`}>{valeur}</span>
    </div>
  )
}

type ConfigurationSmtp = {
  active: boolean
  hote: string
  port: number
  utilisateur: string
  expediteur: string
  destinataire: string
  authentification: boolean
  startTls: boolean
  motDePasseConfigure: boolean
}

const configurationSmtpDemo: ConfigurationSmtp = {
  active: false,
  hote: "smtp.example.invalid",
  port: 587,
  utilisateur: "demo@example.invalid",
  expediteur: "no-reply@example.invalid",
  destinataire: "contact@example.invalid",
  authentification: true,
  startTls: true,
  motDePasseConfigure: false,
}

type ConfigurationWhatsApp = {
  active: boolean
  identifiantNumero: string
  destinataire: string
  modele: string
  langue: string
  jetonConfigure: boolean
}

type DemandeWhatsApp = Omit<ConfigurationWhatsApp, "jetonConfigure">

const configurationWhatsAppDemo: ConfigurationWhatsApp = {
  active: false,
  identifiantNumero: "123456789012345",
  destinataire: "22370000000",
  modele: "autoprime_nouveau_contact",
  langue: "fr",
  jetonConfigure: false,
}

type CompteMeta = {
  idPage: string
  nomPage: string
  idInstagram: string | null
  nomInstagram: string | null
  selectionne: boolean
}

type ConfigurationMeta = {
  appConfiguree: boolean
  uriRetour: string
  comptes: CompteMeta[]
}

type CanalPublicationMeta = {
  demande: boolean
  succes: boolean
  id: string | null
  erreur: string | null
}

type ResultatPublicationMeta = {
  facebook: CanalPublicationMeta
  instagram: CanalPublicationMeta
}

const configurationMetaDemo: ConfigurationMeta = {
  appConfiguree: false,
  uriRetour: "http://localhost:8081/api/admin/meta/callback",
  comptes: [],
}

/**
 * Paramètres du compte connecté : identité, identifiant et mot de passe.
 * Le changement ferme toutes les sessions : reconnexion obligatoire.
 */
export default function AdminParametres() {
  const session = useSession()
  const navigate = useNavigate()
  const dev = estDev(session)
  const roleLabel = dev ? "Développeur" : session?.role === "vendeur" ? "Vendeur" : "Administrateur"
  const peutGererSmtp = session?.role === "admin" || dev

  const [ancien, setAncien] = useState("")
  const [nouveau, setNouveau] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [smtp, setSmtp] = useState<ConfigurationSmtp>(configurationSmtpDemo)
  const [motDePasseSmtp, setMotDePasseSmtp] = useState("")
  const [emailTest, setEmailTest] = useState("")
  const [chargementSmtp, setChargementSmtp] = useState(true)
  const [enregistrementSmtp, setEnregistrementSmtp] = useState(false)
  const [testSmtpEnCours, setTestSmtpEnCours] = useState(false)
  const [erreurSmtp, setErreurSmtp] = useState<string | null>(null)
  const [succesSmtp, setSuccesSmtp] = useState<string | null>(null)
  const [whatsapp, setWhatsApp] = useState<ConfigurationWhatsApp>(configurationWhatsAppDemo)
  const [jetonWhatsApp, setJetonWhatsApp] = useState("")
  const [chargementWhatsApp, setChargementWhatsApp] = useState(true)
  const [enregistrementWhatsApp, setEnregistrementWhatsApp] = useState(false)
  const [testWhatsAppEnCours, setTestWhatsAppEnCours] = useState(false)
  const [erreurWhatsApp, setErreurWhatsApp] = useState<string | null>(null)
  const [succesWhatsApp, setSuccesWhatsApp] = useState<string | null>(null)
  const [meta, setMeta] = useState<ConfigurationMeta>(configurationMetaDemo)
  const [chargementMeta, setChargementMeta] = useState(true)
  const [connexionMetaEnCours, setConnexionMetaEnCours] = useState(false)
  const [publicationMetaEnCours, setPublicationMetaEnCours] = useState(false)
  const resultatRetourMeta = new URLSearchParams(window.location.search).get("meta")
  const [erreurMeta, setErreurMeta] = useState<string | null>(
    resultatRetourMeta === "error" ? "La connexion Meta a échoué ou a été annulée. Vérifiez la configuration et réessayez." : null,
  )
  const [succesMeta, setSuccesMeta] = useState<string | null>(
    resultatRetourMeta === "connected" ? "La Page Meta et ses comptes associés sont connectés." : null,
  )
  const [resultatPublicationMeta, setResultatPublicationMeta] = useState<ResultatPublicationMeta | null>(null)
  const [publicationMeta, setPublicationMeta] = useState({
    message: "",
    urlImage: "",
    urlLien: "",
    facebook: true,
    instagram: false,
  })
  const compteMetaSelectionne = meta.comptes.find((compte) => compte.selectionne)

  useEffect(() => {
    if (!peutGererSmtp) return

    let actif = true
    void apiGet<ConfigurationSmtp>("/api/admin/smtp").then((configuration) => {
      if (!actif) return
      if (configuration) setSmtp(configuration)
      else setErreurSmtp("Impossible de charger la configuration SMTP depuis l'API.")
      setChargementSmtp(false)
    })

    return () => {
      actif = false
    }
  }, [peutGererSmtp])

  useEffect(() => {
    if (!peutGererSmtp) return

    let actif = true
    void apiGet<ConfigurationMeta>("/api/admin/meta").then((configuration) => {
      if (!actif) return
      if (configuration) setMeta(configuration)
      else setErreurMeta((message) => message ?? "Impossible de charger la configuration Facebook/Instagram.")
      setChargementMeta(false)
    })

    return () => {
      actif = false
    }
  }, [peutGererSmtp])

  useEffect(() => {
    if (!peutGererSmtp) return

    let actif = true
    void apiGet<ConfigurationWhatsApp>("/api/admin/whatsapp").then((configuration) => {
      if (!actif) return
      if (configuration) setWhatsApp(configuration)
      else setErreurWhatsApp("Impossible de charger la configuration WhatsApp depuis l'API.")
      setChargementWhatsApp(false)
    })

    return () => {
      actif = false
    }
  }, [peutGererSmtp])

  function modifierSmtp(champSmtp: keyof ConfigurationSmtp, valeur: boolean | number | string) {
    setSmtp((configuration) => ({ ...configuration, [champSmtp]: valeur }))
    setErreurSmtp(null)
    setSuccesSmtp(null)
  }

  async function enregistrerSmtp(evenement: React.FormEvent) {
    evenement.preventDefault()
    setErreurSmtp(null)
    setSuccesSmtp(null)
    setEnregistrementSmtp(true)
    const resultat = await apiEnvoyer<ConfigurationSmtp>("/api/admin/smtp", "PUT", {
      ...smtp,
      motDePasse: motDePasseSmtp,
    })
    setEnregistrementSmtp(false)

    if (resultat.etat === "ok" && resultat.donnees) {
      setSmtp(resultat.donnees)
      setMotDePasseSmtp("")
      setSuccesSmtp("Configuration SMTP enregistrée côté serveur.")
    } else if (resultat.etat === "refus") {
      setErreurSmtp(resultat.message)
    } else {
      setErreurSmtp("Impossible de joindre l'API pour enregistrer la configuration.")
    }
  }

  async function envoyerTestSmtp() {
    setErreurSmtp(null)
    setSuccesSmtp(null)
    setTestSmtpEnCours(true)
    const resultat = await apiEnvoyer<{ message: string }>("/api/admin/smtp/test", "POST", { email: emailTest })
    setTestSmtpEnCours(false)

    if (resultat.etat === "ok") setSuccesSmtp(resultat.donnees?.message ?? "E-mail de test envoyé.")
    else if (resultat.etat === "refus") setErreurSmtp(resultat.message)
    else setErreurSmtp("Impossible de joindre l'API pour envoyer l'e-mail de test.")
  }

  function modifierWhatsApp(champWhatsApp: keyof DemandeWhatsApp, valeur: boolean | string) {
    setWhatsApp((configuration) => ({ ...configuration, [champWhatsApp]: valeur }))
    setErreurWhatsApp(null)
    setSuccesWhatsApp(null)
  }

  async function enregistrerWhatsApp() {
    setErreurWhatsApp(null)
    setSuccesWhatsApp(null)
    setEnregistrementWhatsApp(true)
    const demande: DemandeWhatsApp = {
      active: whatsapp.active,
      identifiantNumero: whatsapp.identifiantNumero,
      destinataire: whatsapp.destinataire,
      modele: whatsapp.modele,
      langue: whatsapp.langue,
    }
    const resultat = await apiEnvoyer<ConfigurationWhatsApp>("/api/admin/whatsapp", "PUT", {
      ...demande,
      jetonAcces: jetonWhatsApp,
      supprimerJeton: false,
    })
    setEnregistrementWhatsApp(false)

    if (resultat.etat === "ok" && resultat.donnees) {
      setWhatsApp(resultat.donnees)
      setJetonWhatsApp("")
      setSuccesWhatsApp("Configuration WhatsApp enregistrée côté serveur.")
    } else if (resultat.etat === "refus") {
      setErreurWhatsApp(resultat.message)
    } else {
      setErreurWhatsApp("Impossible de joindre l'API pour enregistrer la configuration WhatsApp.")
    }
  }

  async function envoyerTestWhatsApp() {
    setErreurWhatsApp(null)
    setSuccesWhatsApp(null)
    setTestWhatsAppEnCours(true)
    const resultat = await apiEnvoyer<{ message: string }>("/api/admin/whatsapp/test", "POST")
    setTestWhatsAppEnCours(false)

    if (resultat.etat === "ok") setSuccesWhatsApp(resultat.donnees?.message ?? "Message WhatsApp de test envoyé.")
    else if (resultat.etat === "refus") setErreurWhatsApp(resultat.message)
    else setErreurWhatsApp("Impossible de joindre l'API pour envoyer le message de test WhatsApp.")
  }

  async function connecterMeta() {
    setErreurMeta(null)
    setSuccesMeta(null)
    setConnexionMetaEnCours(true)
    const resultat = await apiEnvoyer<{ authorizationUrl: string }>("/api/admin/meta/connect", "POST")
    setConnexionMetaEnCours(false)

    if (resultat.etat === "ok" && resultat.donnees?.authorizationUrl) {
      window.location.assign(resultat.donnees.authorizationUrl)
    } else if (resultat.etat === "refus") {
      setErreurMeta(resultat.message)
    } else {
      setErreurMeta("Impossible de joindre l'API pour démarrer la connexion Meta.")
    }
  }

  async function selectionnerCompteMeta(idPage: string) {
    setErreurMeta(null)
    setSuccesMeta(null)
    const resultat = await apiEnvoyer<ConfigurationMeta>("/api/admin/meta/compte", "PUT", { idPage })
    if (resultat.etat === "ok" && resultat.donnees) {
      setMeta(resultat.donnees)
      setSuccesMeta("La Page sélectionnée est prête pour les publications.")
    } else if (resultat.etat === "refus") {
      setErreurMeta(resultat.message)
    } else {
      setErreurMeta("Impossible de joindre l'API pour sélectionner cette Page.")
    }
  }

  async function deconnecterMeta() {
    setErreurMeta(null)
    setSuccesMeta(null)
    const resultat = await apiEnvoyer<null>("/api/admin/meta", "DELETE")
    if (resultat.etat === "ok") {
      setMeta((configuration) => ({ ...configuration, comptes: [] }))
      setSuccesMeta("Les jetons Meta ont été supprimés de cette application.")
    } else if (resultat.etat === "refus") {
      setErreurMeta(resultat.message)
    } else {
      setErreurMeta("Impossible de joindre l'API pour déconnecter Meta.")
    }
  }

  async function publierMeta(evenement: React.FormEvent) {
    evenement.preventDefault()
    setErreurMeta(null)
    setSuccesMeta(null)
    setResultatPublicationMeta(null)
    setPublicationMetaEnCours(true)
    const resultat = await apiEnvoyer<ResultatPublicationMeta>("/api/admin/meta/publier", "POST", publicationMeta)
    setPublicationMetaEnCours(false)

    if (resultat.etat === "ok" && resultat.donnees) {
      setResultatPublicationMeta(resultat.donnees)
      const auMoinsUnePublication = [resultat.donnees.facebook, resultat.donnees.instagram]
        .some((canal) => canal.demande && canal.succes)
      if (auMoinsUnePublication) setSuccesMeta("Résultat de publication reçu de Meta. Vérifiez chaque réseau ci-dessous.")
      else setErreurMeta("Aucune publication n'a abouti. Consultez le détail ci-dessous.")
    } else if (resultat.etat === "refus") {
      setErreurMeta(resultat.message)
    } else {
      setErreurMeta("Impossible de joindre l'API pour publier sur Meta.")
    }
  }

  async function soumettre(evenement: React.FormEvent) {
    evenement.preventDefault()
    setErreur(null)

    if (nouveau.length < 6) {
      setErreur("Le nouveau mot de passe doit contenir au moins 6 caractères.")
      return
    }
    if (nouveau !== confirmation) {
      setErreur("Les deux saisies du nouveau mot de passe ne correspondent pas.")
      return
    }

    setEnvoi(true)
    const reponse = await apiSend<{ message: string }>(
      "/api/auth/mot-de-passe",
      "POST",
      { ancienMotDePasse: ancien, nouveauMotDePasse: nouveau },
    )
    setEnvoi(false)

    if (!reponse) {
      setErreur("Mot de passe actuel incorrect, ou serveur indisponible.")
      return
    }

    await seDeconnecter()
    navigate("/admin/connexion", { replace: true })
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[13px] font-semibold text-brand-red">Compte</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-text-primary md:text-3xl">Paramètres</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Votre accès, votre mot de passe et les informations du site.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        {/* Compte */}
        <section className={carte}>
          <div className="flex items-center gap-3 border-b border-border-light p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-red/10 text-sm font-bold text-brand-red" aria-hidden="true">
              {initiales(session?.nom ?? "?")}
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-bold text-text-primary">{session?.nom ?? "—"}</p>
              <span className="mt-0.5 inline-block rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-semibold text-brand-blue">
                {roleLabel}
              </span>
            </div>
          </div>

          <div className="px-5 py-3">
            <InfoLigne libelle="Identifiant" valeur={session?.identifiant ?? "—"} mono />
            <InfoLigne libelle="Site" valeur={SITE.nomLong} />
            <InfoLigne libelle="Ville" valeur={SITE.adresse.ville} />
            <InfoLigne libelle="Rôle" valeur={roleLabel} />
          </div>

          {dev && (
            <p className="border-t border-border-light px-5 py-3 text-xs text-text-muted">
              L'identifiant du compte technique se définit dans la configuration de l'API
              (<span className="font-mono">DEV_IDENTIFIANT</span>).
            </p>
          )}
        </section>

        {/* Sécurité */}
        {dev ? (
          <section className={carte}>
            <div className="border-b border-border-light p-5">
              <h2 className="font-heading text-lg font-bold text-text-primary">Compte technique</h2>
              <p className="mt-0.5 text-xs text-text-muted">Réservé au mainteneur du site.</p>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-sm text-text-secondary">
                Le compte <span className="font-mono font-semibold text-text-primary">dev</span> n'est pas stocké en base :
                son mot de passe se définit dans le fichier d'environnement de l'API.
              </p>

              <div className="rounded-lg bg-brand-surface px-4 py-3 font-mono text-xs text-text-secondary">
                <p>DEV_IDENTIFIANT=...</p>
                <p className="mt-1">DEV_MOT_DE_PASSE=...</p>
              </div>

              <p className="text-xs text-text-muted">
                Après modification, redémarre l'API. Toutes les sessions seront fermées.
              </p>

              <Link
                to="/admin/comptes"
                className="inline-flex items-center gap-2 rounded-lg border border-border-standard px-4 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:bg-brand-light"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">manage_accounts</span>
                Gérer les comptes
              </Link>
            </div>
          </section>
        ) : (
          <section className={carte}>
            <div className="border-b border-border-light p-5">
              <h2 className="font-heading text-lg font-bold text-text-primary">Changer mon mot de passe</h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Toutes les sessions ouvertes seront fermées.
              </p>
            </div>

            <form onSubmit={soumettre} className="space-y-3.5 p-5">
              <label className="block text-sm font-medium text-text-primary">
                Mot de passe actuel
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={ancien}
                  onChange={(e) => setAncien(e.target.value)}
                  className={champ}
                />
              </label>

              <label className="block text-sm font-medium text-text-primary">
                Nouveau mot de passe
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={nouveau}
                  onChange={(e) => setNouveau(e.target.value)}
                  className={champ}
                />
              </label>

              <label className="block text-sm font-medium text-text-primary">
                Confirmer le nouveau mot de passe
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  className={champ}
                />
              </label>

              {erreur && (
                <p role="alert" className="rounded-lg border border-brand-red/20 bg-brand-red/5 px-3 py-2 text-sm font-semibold text-brand-red">
                  {erreur}
                </p>
              )}

              <button
                type="submit"
                disabled={envoi}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">key</span>
                {envoi ? "Modification…" : "Modifier mon mot de passe"}
              </button>
            </form>
          </section>
        )}
      </div>

      {peutGererSmtp && (
        <section className={`${carte} overflow-hidden`}>
          <div className="border-b border-border-light p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-text-primary">E-mail et serveur SMTP</h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Les messages restent dans la boîte de réception; activez SMTP pour recevoir aussi une notification par e-mail.
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${smtp.active ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                {smtp.active ? "Notifications actives" : "Désactivé"}
              </span>
            </div>
          </div>

          {chargementSmtp ? (
            <p className="p-5 text-sm text-text-muted">Chargement de la configuration…</p>
          ) : (
            <div className="space-y-5 p-5">
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Les valeurs préremplies sont fictives (`.invalid`) et ne peuvent pas envoyer de vrais e-mails. Remplacez-les par les paramètres de votre fournisseur.
              </div>

              <form onSubmit={enregistrerSmtp} className="space-y-4">
                <label className="flex items-start gap-3 rounded-lg border border-border-light p-3 text-sm font-semibold text-text-primary">
                  <input
                    type="checkbox"
                    checked={smtp.active}
                    onChange={(e) => modifierSmtp("active", e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-brand-red"
                  />
                  Activer les notifications e-mail pour les nouveaux messages du formulaire
                </label>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <label className="block text-sm font-medium text-text-primary">
                    Serveur SMTP
                    <input required maxLength={253} value={smtp.hote} onChange={(e) => modifierSmtp("hote", e.target.value)} className={champ} autoComplete="off" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Port
                    <input required type="number" min={1} max={65535} value={smtp.port} onChange={(e) => modifierSmtp("port", Number(e.target.value))} className={champ} />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Nom d'utilisateur
                    <input value={smtp.utilisateur} onChange={(e) => modifierSmtp("utilisateur", e.target.value)} className={champ} autoComplete="username" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Mot de passe SMTP
                    <input
                      type="password"
                      value={motDePasseSmtp}
                      onChange={(e) => setMotDePasseSmtp(e.target.value)}
                      className={champ}
                      autoComplete="new-password"
                      placeholder={smtp.motDePasseConfigure ? "Secret enregistré — vide pour le conserver" : "Aucun secret enregistré"}
                    />
                    <span className="mt-1 block text-xs text-text-muted">
                      Jamais relu dans le navigateur; le serveur le chiffre avant de le stocker.
                    </span>
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Adresse expéditrice
                    <input required type="email" value={smtp.expediteur} onChange={(e) => modifierSmtp("expediteur", e.target.value)} className={champ} autoComplete="email" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Destinataire des notifications
                    <input required type="email" value={smtp.destinataire} onChange={(e) => modifierSmtp("destinataire", e.target.value)} className={champ} autoComplete="email" />
                  </label>
                </div>

                <div className="flex flex-wrap gap-5">
                  <label className="flex items-center gap-2 text-sm text-text-primary">
                    <input type="checkbox" checked={smtp.authentification} onChange={(e) => modifierSmtp("authentification", e.target.checked)} className="h-4 w-4 accent-brand-red" />
                    Authentification SMTP
                  </label>
                  <label className="flex items-center gap-2 text-sm text-text-primary">
                    <input type="checkbox" checked={smtp.startTls} onChange={(e) => modifierSmtp("startTls", e.target.checked)} className="h-4 w-4 accent-brand-red" />
                    Utiliser STARTTLS
                  </label>
                </div>

                <div className="rounded-lg bg-brand-surface px-4 py-3 text-xs text-text-secondary">
                  Si vous ajoutez un mot de passe, configurez d'abord `SMTP_CONFIG_ENCRYPTION_KEY` dans l'environnement de l'API (32 caractères minimum), puis redémarrez-la. N'ajoutez jamais les identifiants SMTP à `VITE_*`.
                </div>

                {erreurSmtp && <p role="alert" className="rounded-lg border border-brand-red/20 bg-brand-red/5 px-3 py-2 text-sm font-semibold text-brand-red">{erreurSmtp}</p>}
                {succesSmtp && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">{succesSmtp}</p>}

                <button
                  type="submit"
                  disabled={enregistrementSmtp}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 md:w-auto"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">save</span>
                  {enregistrementSmtp ? "Enregistrement…" : "Enregistrer la configuration SMTP"}
                </button>
              </form>

              <div className="border-t border-border-light pt-5">
                <h3 className="font-heading text-base font-bold text-text-primary">Tester l'envoi</h3>
                <p className="mt-1 text-xs text-text-muted">Le test envoie un vrai e-mail à l'adresse indiquée si le serveur SMTP est configuré.</p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <label className="sr-only" htmlFor="smtp-test-email">Adresse e-mail de test</label>
                  <input
                    id="smtp-test-email"
                    type="email"
                    required
                    value={emailTest}
                    onChange={(e) => setEmailTest(e.target.value)}
                    placeholder="votre-adresse@exemple.com"
                    className={`${champ} mt-0 sm:flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => void envoyerTestSmtp()}
                    disabled={testSmtpEnCours || !emailTest.trim()}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-border-standard px-4 py-2.5 text-sm font-bold text-text-primary transition-colors hover:bg-brand-light disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">send</span>
                    {testSmtpEnCours ? "Envoi…" : "Envoyer un test"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {peutGererSmtp && (
        <section className={`${carte} overflow-hidden`}>
          <div className="border-b border-border-light p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-text-primary">WhatsApp Business</h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Recevez une notification WhatsApp lorsqu'un nouveau message arrive sur le site.
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${whatsapp.active ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                {whatsapp.active ? "Notifications actives" : "Désactivé"}
              </span>
            </div>
          </div>

          {chargementWhatsApp ? (
            <p className="p-5 text-sm text-text-muted">Chargement de la configuration…</p>
          ) : (
            <div className="space-y-5 p-5">
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Les paramètres préremplis sont fictifs et l'envoi est désactivé. Pour l'utiliser, configurez WhatsApp Cloud API (Meta), un numéro professionnel et un modèle approuvé.
              </div>

              <form onSubmit={(evenement) => { evenement.preventDefault(); void enregistrerWhatsApp() }} className="space-y-4">
                <label className="flex items-start gap-3 rounded-lg border border-border-light p-3 text-sm font-semibold text-text-primary">
                  <input
                    type="checkbox"
                    checked={whatsapp.active}
                    onChange={(e) => modifierWhatsApp("active", e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-brand-red"
                  />
                  Activer les notifications WhatsApp pour les nouveaux messages du formulaire
                </label>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <label className="block text-sm font-medium text-text-primary">
                    ID du numéro WhatsApp Meta
                    <input required inputMode="numeric" maxLength={64} value={whatsapp.identifiantNumero} onChange={(e) => modifierWhatsApp("identifiantNumero", e.target.value)} className={champ} autoComplete="off" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Numéro destinataire (format international)
                    <input required type="tel" maxLength={16} value={whatsapp.destinataire} onChange={(e) => modifierWhatsApp("destinataire", e.target.value)} className={champ} autoComplete="tel" placeholder="22370000000" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Nom du modèle approuvé
                    <input required maxLength={512} value={whatsapp.modele} onChange={(e) => modifierWhatsApp("modele", e.target.value)} className={champ} autoComplete="off" placeholder="autoprime_nouveau_contact" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary">
                    Langue du modèle
                    <input required maxLength={16} value={whatsapp.langue} onChange={(e) => modifierWhatsApp("langue", e.target.value)} className={champ} autoComplete="off" placeholder="fr" />
                  </label>
                  <label className="block text-sm font-medium text-text-primary md:col-span-2">
                    Jeton d'accès Meta
                    <input
                      type="password"
                      value={jetonWhatsApp}
                      onChange={(e) => setJetonWhatsApp(e.target.value)}
                      className={champ}
                      autoComplete="new-password"
                      placeholder={whatsapp.jetonConfigure ? "Jeton enregistré — vide pour le conserver" : "Aucun jeton enregistré"}
                    />
                    <span className="mt-1 block text-xs text-text-muted">
                      Le jeton n'est jamais relu dans le navigateur; l'API le chiffre avant stockage.
                    </span>
                  </label>
                </div>

                <div className="rounded-lg bg-brand-surface px-4 py-3 text-xs text-text-secondary">
                  Le modèle doit être approuvé dans Meta et contenir trois variables de corps dans cet ordre : nom du client, téléphone/e-mail, sujet. La clé `SMTP_CONFIG_ENCRYPTION_KEY` (32 caractères minimum) protège les jetons et mots de passe; ne mettez jamais de secret dans `VITE_*`.
                </div>

                {erreurWhatsApp && <p role="alert" className="rounded-lg border border-brand-red/20 bg-brand-red/5 px-3 py-2 text-sm font-semibold text-brand-red">{erreurWhatsApp}</p>}
                {succesWhatsApp && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">{succesWhatsApp}</p>}

                <button
                  type="submit"
                  disabled={enregistrementWhatsApp}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 md:w-auto"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">save</span>
                  {enregistrementWhatsApp ? "Enregistrement…" : "Enregistrer la configuration WhatsApp"}
                </button>
              </form>

              <div className="border-t border-border-light pt-5">
                <h3 className="font-heading text-base font-bold text-text-primary">Tester l'envoi</h3>
                <p className="mt-1 text-xs text-text-muted">
                  Le test envoie un vrai message au numéro destinataire configuré. Enregistrez d'abord la configuration.
                </p>
                <button
                  type="button"
                  onClick={() => void envoyerTestWhatsApp()}
                  disabled={testWhatsAppEnCours || !whatsapp.jetonConfigure}
                  className="mt-3 inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-border-standard px-4 py-2.5 text-sm font-bold text-text-primary transition-colors hover:bg-brand-light disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">send</span>
                  {testWhatsAppEnCours ? "Envoi…" : "Envoyer un message de test"}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {peutGererSmtp && (
        <section className={`${carte} overflow-hidden`}>
          <div className="border-b border-border-light p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-text-primary">Facebook et Instagram</h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Connectez une Page Meta et publiez depuis AutoPrime.
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${meta.comptes.length ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                {meta.comptes.length ? `${meta.comptes.length} Page${meta.comptes.length > 1 ? "s" : ""} connectée${meta.comptes.length > 1 ? "s" : ""}` : "Non connecté"}
              </span>
            </div>
          </div>

          {chargementMeta ? (
            <p className="p-5 text-sm text-text-muted">Chargement de la configuration Meta…</p>
          ) : (
            <div className="space-y-5 p-5">
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                La connexion utilise l'API Graph officielle directement depuis l'API AutoPrime : aucun SDK à ajouter. L'App ID et l'App Secret restent côté serveur; les jetons de Page sont chiffrés et ne sont jamais renvoyés au navigateur.
              </div>

              {!meta.appConfiguree && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  Pour activer la connexion, définissez <span className="font-mono font-bold">META_APP_ID</span>, <span className="font-mono font-bold">META_APP_SECRET</span>, <span className="font-mono font-bold">META_REDIRECT_URI</span> et <span className="font-mono font-bold">META_FRONTEND_URL</span> dans l'environnement de l'API, puis redémarrez-la.
                </div>
              )}

              <div className="rounded-lg bg-brand-surface px-4 py-3 text-xs text-text-secondary">
                Dans Meta for Developers, créez une application, activez Facebook Login, ajoutez exactement cette URL de retour OAuth, puis demandez les permissions <span className="font-mono">pages_show_list</span>, <span className="font-mono">pages_read_engagement</span>, <span className="font-mono">pages_manage_posts</span>, <span className="font-mono">instagram_basic</span> et <span className="font-mono">instagram_content_publish</span>. En mode développement, les comptes autorisés comme rôles de test peuvent se connecter; pour les autres comptes, Meta exige l'examen des permissions.
                <p className="mt-2 break-all font-mono">{meta.uriRetour}</p>
              </div>

              {meta.comptes.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <label className="block flex-1 text-sm font-medium text-text-primary">
                    Page à utiliser
                    <select
                      value={compteMetaSelectionne?.idPage ?? ""}
                      onChange={(e) => void selectionnerCompteMeta(e.target.value)}
                      className={champ}
                    >
                      <option value="" disabled>Choisir une Page</option>
                      {meta.comptes.map((compte) => (
                        <option key={compte.idPage} value={compte.idPage}>
                          {compte.nomPage}{compte.nomInstagram ? ` — Instagram @${compte.nomInstagram}` : " — sans Instagram professionnel lié"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => void deconnecterMeta()}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-border-standard px-4 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:bg-brand-light"
                  >
                    Déconnecter
                  </button>
                </div>
              )}

              {meta.comptes.length === 0 && (
                <button
                  type="button"
                  onClick={() => void connecterMeta()}
                  disabled={!meta.appConfiguree || connexionMetaEnCours}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">{connexionMetaEnCours ? "hourglass_top" : "link"}</span>
                  {connexionMetaEnCours ? "Ouverture de Meta…" : "Connecter Facebook et Instagram"}
                </button>
              )}

              {compteMetaSelectionne && (
                <form onSubmit={publierMeta} className="space-y-4 border-t border-border-light pt-5">
                  <div>
                    <h3 className="font-heading text-base font-bold text-text-primary">Nouvelle publication</h3>
                    <p className="mt-1 text-xs text-text-muted">La publication est immédiate et visible publiquement; vérifiez le texte avant de l'envoyer.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex items-start gap-3 rounded-lg border border-border-light p-3 text-sm font-semibold text-text-primary">
                      <input type="checkbox" checked={publicationMeta.facebook} onChange={(e) => setPublicationMeta((valeur) => ({ ...valeur, facebook: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-brand-red" />
                      Page Facebook — {compteMetaSelectionne.nomPage}
                    </label>
                    <label className={`flex items-start gap-3 rounded-lg border border-border-light p-3 text-sm font-semibold ${compteMetaSelectionne.idInstagram ? "text-text-primary" : "text-text-muted"}`}>
                      <input
                        type="checkbox"
                        checked={publicationMeta.instagram}
                        disabled={!compteMetaSelectionne.idInstagram}
                        onChange={(e) => setPublicationMeta((valeur) => ({ ...valeur, instagram: e.target.checked }))}
                        className="mt-0.5 h-4 w-4 accent-brand-red"
                      />
                      Instagram{compteMetaSelectionne.nomInstagram ? ` @${compteMetaSelectionne.nomInstagram}` : " — compte professionnel non lié"}
                    </label>
                  </div>

                  <label className="block text-sm font-medium text-text-primary">
                    Texte de la publication
                    <textarea
                      required
                      maxLength={2200}
                      rows={5}
                      value={publicationMeta.message}
                      onChange={(e) => setPublicationMeta((valeur) => ({ ...valeur, message: e.target.value }))}
                      className={champ}
                      placeholder="Nouveau véhicule disponible chez AutoPrime…"
                    />
                    <span className="mt-1 block text-right text-xs text-text-muted">{publicationMeta.message.length}/2 200 caractères</span>
                  </label>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium text-text-primary">
                      URL publique de l'image JPEG{publicationMeta.instagram ? " (obligatoire pour Instagram)" : " (facultative)"}
                      <input
                        type="url"
                        required={publicationMeta.instagram}
                        maxLength={2048}
                        value={publicationMeta.urlImage}
                        onChange={(e) => setPublicationMeta((valeur) => ({ ...valeur, urlImage: e.target.value }))}
                        className={champ}
                        placeholder="https://votre-site.com/images/vehicule.jpg"
                      />
                    </label>
                    <label className="block text-sm font-medium text-text-primary">
                      Lien à joindre sur Facebook (facultatif)
                      <input
                        type="url"
                        maxLength={2048}
                        value={publicationMeta.urlLien}
                        onChange={(e) => setPublicationMeta((valeur) => ({ ...valeur, urlLien: e.target.value }))}
                        className={champ}
                        placeholder="https://votre-site.com/vehicule/123"
                      />
                    </label>
                  </div>

                  <p className="rounded-lg bg-brand-surface px-4 py-3 text-xs text-text-secondary">
                    Instagram exige un compte professionnel et une image JPEG publique accessible en HTTPS; Meta doit pouvoir la télécharger. Les permissions de publication doivent être autorisées par Meta pour votre application.
                  </p>

                  {erreurMeta && <p role="alert" className="rounded-lg border border-brand-red/20 bg-brand-red/5 px-3 py-2 text-sm font-semibold text-brand-red">{erreurMeta}</p>}
                  {succesMeta && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">{succesMeta}</p>}
                  {resultatPublicationMeta && (
                    <div className="space-y-1 rounded-lg border border-border-light p-3 text-sm">
                      {resultatPublicationMeta.facebook.demande && (
                        <p className={resultatPublicationMeta.facebook.succes ? "text-green-800" : "text-brand-red"}>
                          Facebook : {resultatPublicationMeta.facebook.succes ? `publication créée${resultatPublicationMeta.facebook.id ? ` (${resultatPublicationMeta.facebook.id})` : ""}` : resultatPublicationMeta.facebook.erreur}
                        </p>
                      )}
                      {resultatPublicationMeta.instagram.demande && (
                        <p className={resultatPublicationMeta.instagram.succes ? "text-green-800" : "text-brand-red"}>
                          Instagram : {resultatPublicationMeta.instagram.succes ? `publication créée${resultatPublicationMeta.instagram.id ? ` (${resultatPublicationMeta.instagram.id})` : ""}` : resultatPublicationMeta.instagram.erreur}
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={publicationMetaEnCours || (!publicationMeta.facebook && !publicationMeta.instagram)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 md:w-auto"
                  >
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">send</span>
                    {publicationMetaEnCours ? "Publication en cours…" : "Publier maintenant"}
                  </button>
                </form>
              )}

              {(erreurMeta || succesMeta) && !compteMetaSelectionne && (
                <div>
                  {erreurMeta && <p role="alert" className="rounded-lg border border-brand-red/20 bg-brand-red/5 px-3 py-2 text-sm font-semibold text-brand-red">{erreurMeta}</p>}
                  {succesMeta && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">{succesMeta}</p>}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
