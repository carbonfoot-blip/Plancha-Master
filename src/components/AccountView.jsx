import React from 'react';
import {
  User,
  Crown,
  LogOut,
  LogIn,
  ShieldCheck,
  Cloud,
  Smartphone,
  Sparkles,
  Lock,
  Unlock,
  Plus,
  Users,
  RotateCcw,
  ChevronRight,
  Database
} from 'lucide-react';

export default function AccountView({
  user,
  isAdmin,
  isCloudActive,
  portions,
  setPortions,
  selectedCount,
  hasUnreadReleaseNotes,
  onOpenAuth,
  onLogout,
  onOpenSubscription,
  onOpenPwaModal,
  onOpenReleaseNotes,
  onOpenCloudConfig,
  onOpenAdminAuth,
  onLockAdmin,
  onOpenNewRecipe,
  onResetMenu
}) {
  const isPremiumUser = Boolean(isAdmin || user?.plan === 'premium');

  return (
    <div className="screen-container animate-fade-in" id="account-screen">
      <div className="account-grid">
        {/* Card 1 : Profil & Authentification */}
        <section className="pm-card account-profile-card">
          <div className="account-profile-top">
            <div className="account-avatar-lg">
              {user?.isLoggedIn
                ? (user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U')
                : <User size={26} />}
            </div>
            <div className="account-profile-meta">
              <h2 className="account-user-name">
                {user?.isLoggedIn ? (user.displayName || user.email?.split('@')[0]) : 'Invité'}
              </h2>
              <p className="account-user-email">
                {user?.isLoggedIn ? user.email : 'Connectez-vous pour synchroniser vos repas'}
              </p>
              <div className="account-role-badges">
                {isAdmin ? (
                  <span className="sem-badge sem-badge-fire">
                    <ShieldCheck size={12} /> Administrateur
                  </span>
                ) : user?.plan === 'premium' ? (
                  <span className="sem-badge sem-badge-amber">
                    <Crown size={12} /> Premium
                  </span>
                ) : (
                  <span className="sem-badge sem-badge-slate">Forfait Gratuit</span>
                )}
                {isCloudActive && (
                  <span className="sem-badge sem-badge-emerald">
                    <Cloud size={12} /> Cloud actif
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="account-profile-actions">
            {user?.isLoggedIn ? (
              <button
                type="button"
                className="btn-secondary-dark btn-full"
                onClick={onLogout}
                id="btn-account-logout"
              >
                <LogOut size={16} />
                <span>Se déconnecter</span>
              </button>
            ) : (
              <div className="account-auth-pair">
                <button
                  type="button"
                  className="btn-accent-primary"
                  onClick={() => onOpenAuth('login')}
                  id="btn-account-login"
                >
                  <LogIn size={16} />
                  <span>Connexion</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary-dark"
                  onClick={() => onOpenAuth('register')}
                  id="btn-account-register"
                >
                  <span>Créer un compte</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Card 2 : Abonnement Premium */}
        {!isPremiumUser && (
          <section className="pm-card account-premium-card">
            <div className="account-premium-header">
              <div className="premium-icon-box">
                <Crown size={22} />
              </div>
              <div>
                <h3 className="card-heading-sm">PlanchaMaster Premium</h3>
                <p className="card-sub-muted">
                  Menu hebdo, liste d'épicerie intelligente & commande en ligne — 2,99 $/mois ou 24,99 $/an.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn-accent-primary btn-full"
              onClick={onOpenSubscription}
              id="btn-account-upgrade"
            >
              <Crown size={16} />
              <span>Voir les forfaits Premium</span>
            </button>
          </section>
        )}

        {/* Card 3 : Réglages Cuisine */}
        <section className="pm-card">
          <h3 className="account-section-label">Préférences cuisine</h3>

          <div className="account-setting-row">
            <div className="setting-info">
              <div className="setting-icon-wrap sem-fire">
                <Users size={18} />
              </div>
              <div>
                <div className="setting-title">Portions par repas</div>
                <div className="setting-sub">Ajuste automatiquement les quantités</div>
              </div>
            </div>
            <div className="compact-stepper">
              <button
                type="button"
                className="btn-stepper-touch"
                onClick={() => setPortions(Math.max(1, portions - 1))}
                disabled={portions <= 1}
                aria-label="Diminuer"
              >
                −
              </button>
              <span className="stepper-val-lg tabular-nums">{portions}</span>
              <button
                type="button"
                className="btn-stepper-touch"
                onClick={() => setPortions(Math.min(12, portions + 1))}
                disabled={portions >= 12}
                aria-label="Augmenter"
              >
                +
              </button>
            </div>
          </div>

          {selectedCount > 0 && (
            <button
              type="button"
              className="account-list-btn is-danger"
              onClick={onResetMenu}
            >
              <div className="setting-info">
                <div className="setting-icon-wrap sem-rose">
                  <RotateCcw size={18} />
                </div>
                <div>
                  <div className="setting-title">Réinitialiser le menu</div>
                  <div className="setting-sub tabular-nums">{selectedCount} repas sélectionnés</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted" />
            </button>
          )}
        </section>

        {/* Card 4 : Application & Mises à jour */}
        <section className="pm-card">
          <h3 className="account-section-label">Application & Infos</h3>

          <button
            type="button"
            className="account-list-btn"
            onClick={onOpenPwaModal}
            id="btn-account-pwa"
          >
            <div className="setting-info">
              <div className="setting-icon-wrap sem-cyan">
                <Smartphone size={18} />
              </div>
              <div>
                <div className="setting-title">Installer l'application (PWA)</div>
                <div className="setting-sub">Accès rapide plein écran sur iPhone & Android</div>
              </div>
            </div>
            <ChevronRight size={18} className="text-muted" />
          </button>

          <button
            type="button"
            className="account-list-btn"
            onClick={onOpenReleaseNotes}
            id="btn-account-releases"
          >
            <div className="setting-info">
              <div className="setting-icon-wrap sem-violet">
                <Sparkles size={18} />
              </div>
              <div>
                <div className="setting-title">
                  Nouveautés & versions
                  {hasUnreadReleaseNotes && <span className="inline-new-dot" />}
                </div>
                <div className="setting-sub">Dernières améliorations de PlanchaMaster</div>
              </div>
            </div>
            <ChevronRight size={18} className="text-muted" />
          </button>
        </section>

        {/* Card 5 : Espace Administrateur & Firebase Cloud */}
        <section className="pm-card">
          <h3 className="account-section-label">Cloud & Administration</h3>

          {isAdmin ? (
            <>
              <button
                type="button"
                className="account-list-btn"
                onClick={onOpenNewRecipe}
                id="btn-account-new-recipe"
              >
                <div className="setting-info">
                  <div className="setting-icon-wrap sem-fire">
                    <Plus size={18} />
                  </div>
                  <div>
                    <div className="setting-title">Créer une nouvelle recette</div>
                    <div className="setting-sub">Ajouter au catalogue partagé</div>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted" />
              </button>

              <button
                type="button"
                className="account-list-btn"
                onClick={onOpenCloudConfig}
                id="btn-account-cloud"
              >
                <div className="setting-info">
                  <div className={`setting-icon-wrap ${isCloudActive ? 'sem-emerald' : 'sem-amber'}`}>
                    <Database size={18} />
                  </div>
                  <div>
                    <div className="setting-title">Configuration Firebase Cloud</div>
                    <div className="setting-sub">
                      {isCloudActive ? 'Connecté à Firestore' : 'Mode local actif'}
                    </div>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted" />
              </button>

              <button
                type="button"
                className="account-list-btn"
                onClick={onLockAdmin}
                id="btn-account-lock-admin"
              >
                <div className="setting-info">
                  <div className="setting-icon-wrap sem-rose">
                    <Unlock size={18} />
                  </div>
                  <div>
                    <div className="setting-title">Verrouiller le mode Admin</div>
                    <div className="setting-sub">Quitter les privilèges d'édition</div>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted" />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="account-list-btn"
              onClick={onOpenAdminAuth}
              id="btn-account-unlock-admin"
            >
              <div className="setting-info">
                <div className="setting-icon-wrap sem-slate">
                  <Lock size={18} />
                </div>
                <div>
                  <div className="setting-title">Accès Administrateur (PIN)</div>
                  <div className="setting-sub">Gérer le catalogue et Firebase Cloud</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted" />
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
