import React from 'react';
import {
  Flame,
  CalendarDays,
  ShoppingCart,
  Tag,
  User,
  Plus,
  Users,
  Lock,
  Sparkles,
  X,
  Crown
} from 'lucide-react';

export default function Navbar({
  activeTab,
  onSelectTab,
  selectedCount,
  groceryStats,
  dealsCount,
  portions,
  setPortions,
  isAdmin,
  user,
  onOpenNewRecipe,
  onOpenSubscription,
  onOpenReleaseNotes,
  hasUnreadReleaseNotes,
  activeReleaseNotes,
  showBroadcastBanner,
  onDismissBroadcast
}) {
  const isPremiumUser = Boolean(isAdmin || user?.plan === 'premium');

  const navItems = [
    {
      id: 'recipes',
      label: 'Recettes',
      icon: Flame,
      badge: selectedCount > 0 ? `${selectedCount}` : null,
      isLocked: false
    },
    {
      id: 'menu',
      label: 'Menu',
      icon: CalendarDays,
      badge: selectedCount > 0 ? `${selectedCount}` : null,
      isLocked: !isPremiumUser
    },
    {
      id: 'grocery',
      label: 'Épicerie',
      icon: ShoppingCart,
      isCentral: true,
      badge: groceryStats?.totalItems > 0 ? `${groceryStats.totalItems - groceryStats.checkedItems}` : null,
      isLocked: !isPremiumUser
    },
    {
      id: 'deals',
      label: 'Rabais',
      icon: Tag,
      badge: null,
      isLocked: false
    },
    {
      id: 'account',
      label: 'Compte',
      icon: User,
      hasDot: hasUnreadReleaseNotes,
      isLocked: false
    }
  ];

  // Dynamic minimalist top bar metadata
  const headerMeta = {
    recipes: {
      title: 'Recettes',
      counter: `${selectedCount} / 5 repas`
    },
    menu: {
      title: 'Menu',
      counter: `${selectedCount} repas`
    },
    grocery: {
      title: 'Épicerie',
      counter: `${groceryStats?.checkedItems || 0}/${groceryStats?.totalItems || 0} articles`
    },
    deals: {
      title: 'Rabais',
      counter: `${dealsCount || 0} spéciaux`
    },
    account: {
      title: 'Compte',
      counter: isAdmin ? 'Admin' : user?.plan === 'premium' ? 'Premium' : 'Gratuit'
    }
  }[activeTab] || { title: 'PlanchaMaster', counter: '' };

  const handleNavClick = (item) => {
    if (item.isLocked) {
      onOpenSubscription();
      return;
    }
    onSelectTab(item.id);
  };

  return (
    <>
      {/* =====================================================================
          DESKTOP LEFT SIDEBAR (>= 1024px)
          ===================================================================== */}
      <aside className="desktop-sidebar" aria-label="Navigation principale">
        <div className="sidebar-brand" onClick={() => onSelectTab('recipes')} role="button" tabIndex={0}>
          <div className="brand-flame-badge">
            <Flame size={22} />
          </div>
          <div className="brand-text-stack">
            <span className="brand-name">
              Plancha<span className="text-accent">Master</span>
            </span>
            <span className="brand-sub">Cuisine & Épicerie QC</span>
          </div>
        </div>

        <nav className="sidebar-nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`sidebar-nav-${item.id}`}
                className={`sidebar-nav-btn ${isActive ? 'is-active' : ''} ${item.isCentral ? 'is-featured-grocery' : ''} ${item.isLocked ? 'is-locked' : ''}`}
                onClick={() => handleNavClick(item)}
              >
                <span className="sidebar-nav-icon-wrap">
                  <Icon size={20} />
                  {item.hasDot && <span className="nav-unread-dot" />}
                </span>
                <span className="sidebar-nav-label">{item.label}</span>
                {item.isLocked ? (
                  <Lock size={14} className="sidebar-lock-icon" />
                ) : item.badge ? (
                  <span className="sidebar-nav-badge tabular-nums">{item.badge}</span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom-stack">
          {/* Quick Portions Stepper */}
          <div className="sidebar-portions-card">
            <div className="sidebar-portions-label">
              <Users size={15} className="text-accent" />
              <span>Portions</span>
            </div>
            <div className="compact-stepper">
              <button
                type="button"
                className="btn-stepper-mini"
                onClick={() => setPortions(Math.max(1, portions - 1))}
                disabled={portions <= 1}
                aria-label="Diminuer les portions"
              >
                −
              </button>
              <span className="stepper-val tabular-nums">{portions}</span>
              <button
                type="button"
                className="btn-stepper-mini"
                onClick={() => setPortions(Math.min(12, portions + 1))}
                disabled={portions >= 12}
                aria-label="Augmenter les portions"
              >
                +
              </button>
            </div>
          </div>

          {!isPremiumUser && (
            <button
              type="button"
              className="sidebar-premium-cta"
              onClick={onOpenSubscription}
            >
              <Crown size={16} />
              <span>Passer à Premium</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              className="sidebar-add-recipe-btn"
              onClick={onOpenNewRecipe}
            >
              <Plus size={16} />
              <span>Nouvelle recette</span>
            </button>
          )}
        </div>
      </aside>

      {/* =====================================================================
          MINIMALIST TOP HEADER (Mobile & Desktop)
          ===================================================================== */}
      <header className="top-minimal-header">
        <div className="top-header-inner">
          <div className="top-header-left">
            <div className="mobile-logo-mark" onClick={() => onSelectTab('recipes')} role="button" tabIndex={0}>
              <Flame size={18} />
            </div>
            <h1 className="top-header-title">{headerMeta.title}</h1>
            <span className="top-header-counter tabular-nums">{headerMeta.counter}</span>
          </div>

          <div className="top-header-right">
            {/* Compact Portions Pill on Mobile/Tablet */}
            <div className="header-portions-pill" title="Portions familiales">
              <button
                type="button"
                className="btn-pill-step"
                onClick={() => setPortions(Math.max(1, portions - 1))}
                disabled={portions <= 1}
                aria-label="Diminuer les portions"
              >
                −
              </button>
              <span className="header-portions-val tabular-nums">
                <Users size={13} /> {portions}
              </span>
              <button
                type="button"
                className="btn-pill-step"
                onClick={() => setPortions(Math.min(12, portions + 1))}
                disabled={portions >= 12}
                aria-label="Augmenter les portions"
              >
                +
              </button>
            </div>

            {isAdmin ? (
              <button
                type="button"
                className="btn-header-action-primary"
                onClick={onOpenNewRecipe}
                id="btn-header-add-recipe"
                title="Créer une nouvelle recette"
              >
                <Plus size={17} />
                <span className="hide-xs">Recette</span>
              </button>
            ) : !isPremiumUser ? (
              <button
                type="button"
                className="btn-header-premium"
                onClick={onOpenSubscription}
                title="Passer à Premium"
              >
                <Crown size={15} />
                <span className="hide-xs">Premium</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn-header-icon"
                onClick={onOpenReleaseNotes}
                title="Nouveautés"
                aria-label="Nouveautés"
              >
                <Sparkles size={17} />
                {hasUnreadReleaseNotes && <span className="nav-unread-dot" />}
              </button>
            )}
          </div>
        </div>

        {/* Subtle Dismissible Release Notes Strip */}
        {showBroadcastBanner && activeReleaseNotes?.length > 0 && (
          <div className="broadcast-strip-dark">
            <button
              type="button"
              className="broadcast-strip-trigger"
              onClick={onOpenReleaseNotes}
            >
              <span className="broadcast-ver-pill">✨ {activeReleaseNotes[0].version}</span>
              <span className="broadcast-msg-truncate">{activeReleaseNotes[0].title}</span>
            </button>
            <button
              type="button"
              className="broadcast-close-btn"
              onClick={onDismissBroadcast}
              aria-label="Masquer"
            >
              <X size={15} />
            </button>
          </div>
        )}
      </header>

      {/* =====================================================================
          MOBILE BOTTOM NAVIGATION BAR (< 1024px) — 5 BUTTONS, CENTRAL ELEVATED
          ===================================================================== */}
      <nav className="mobile-bottom-nav" aria-label="Navigation mobile">
        <div className="mobile-bottom-nav-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            if (item.isCentral) {
              return (
                <div key={item.id} className="bottom-nav-central-slot">
                  <button
                    type="button"
                    id={`mobile-nav-${item.id}`}
                    className={`bottom-nav-central-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleNavClick(item)}
                    aria-label={item.label}
                  >
                    <Icon size={24} strokeWidth={2.2} />
                    {item.isLocked ? (
                      <span className="central-lock-badge">
                        <Lock size={10} />
                      </span>
                    ) : item.badge ? (
                      <span className="central-count-badge tabular-nums">{item.badge}</span>
                    ) : null}
                  </button>
                  <span className={`bottom-nav-central-label ${isActive ? 'is-active' : ''}`}>
                    {item.label}
                  </span>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                id={`mobile-nav-${item.id}`}
                className={`bottom-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item)}
                aria-label={item.label}
              >
                <span className="bottom-nav-icon-box">
                  <Icon size={21} strokeWidth={isActive ? 2.3 : 1.8} />
                  {item.isLocked && (
                    <span className="nav-mini-lock">
                      <Lock size={9} />
                    </span>
                  )}
                  {item.hasDot && <span className="nav-unread-dot" />}
                  {!item.isLocked && item.badge && item.id === 'menu' && (
                    <span className="nav-mini-badge tabular-nums">{item.badge}</span>
                  )}
                </span>
                <span className="bottom-nav-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
