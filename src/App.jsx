import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { RECIPES_DATA } from './data/recipes';
import { WEEKLY_DEALS_DATA } from './data/weeklyDeals';
import {
  loadRecipesFromDb,
  saveRecipeToDb,
  deleteRecipeFromDb,
  resetAllRecipesToDefaults
} from './services/dbService';
import { buildGroceryList, getGroceryStats } from './utils/groceryEngine';
import {
  decodeShareState,
  shareMenuAndGrocery,
  decodeFavoritesShare,
  shareFavorites
} from './utils/shareUtils';
import Navbar from './components/Navbar';
import Step1Selection from './components/Step1Selection';
import StepRabaisSemaine from './components/StepRabaisSemaine';
import Step2WeeklyMenu from './components/Step2WeeklyMenu';
import Step3GroceryList from './components/Step3GroceryList';
import AccountView from './components/AccountView';
import RecipeDetailModal from './components/RecipeDetailModal';
import RecipeEditorModal from './components/RecipeEditorModal';
import CloudConfigModal from './components/CloudConfigModal';
import AdminAuthModal from './components/AdminAuthModal';
import PwaInstallModal from './components/PwaInstallModal';
import ReleaseNotesModal from './components/ReleaseNotesModal';
import AuthModal from './components/AuthModal';
import SubscriptionModal from './components/SubscriptionModal';
import { getStoredUser, updateUserSubscription, logoutUser } from './services/authService';
import { getActiveReleaseNotes, RELEASE_NOTES_DATA } from './data/releaseNotes';
import './App.css';

const LOCAL_STORAGE_KEY_RECIPES = 'plancha_menu_selected_recipes';
const LOCAL_STORAGE_KEY_PORTIONS = 'plancha_menu_portions';
const LOCAL_STORAGE_KEY_CHECKED = 'plancha_menu_checked_grocery';
const LOCAL_STORAGE_KEY_CUSTOM = 'plancha_menu_custom_items';
const LOCAL_STORAGE_KEY_EXCLUDED = 'plancha_menu_excluded_ingredients';
const LOCAL_STORAGE_KEY_FAVORITES = 'plancha_favorite_recipe_ids';
const LOCAL_STORAGE_KEY_IS_ADMIN = 'plancha_master_is_admin_logged';
const LOCAL_STORAGE_KEY_LAST_SEEN_RELEASE = 'plancha_last_seen_release_id';
const LOCAL_STORAGE_KEY_DISMISSED_BROADCAST = 'plancha_dismissed_broadcast_id';

export default function App() {
  // 5-tab navigation: 'recipes' | 'menu' | 'grocery' | 'deals' | 'account'
  const [activeTab, setActiveTab] = useState('recipes');
  const [grocerySubTab, setGrocerySubTab] = useState('list'); // 'list' | 'online'

  const [recipes, setRecipes] = useState(RECIPES_DATA);
  const [isCloudActive, setIsCloudActive] = useState(false);

  const [favoriteRecipeIds, setFavoriteRecipeIds] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_FAVORITES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Erreur lecture favoris:', e);
    }
    return ['rec-01', 'rec-04'];
  });

  const activeReleaseNotes = useMemo(() => getActiveReleaseNotes(7), []);
  const [showReleaseNotesModal, setShowReleaseNotesModal] = useState(false);
  const [incomingFavsMessage, setIncomingFavsMessage] = useState('');

  const [lastSeenReleaseId, setLastSeenReleaseId] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_KEY_LAST_SEEN_RELEASE) || '';
    } catch {
      return '';
    }
  });

  const [dismissedBroadcastId, setDismissedBroadcastId] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_KEY_DISMISSED_BROADCAST) || '';
    } catch {
      return '';
    }
  });

  const latestReleaseId = activeReleaseNotes[0]?.id || '';
  const hasUnreadReleaseNotes = Boolean(latestReleaseId && lastSeenReleaseId !== latestReleaseId);
  const showBroadcastBanner = Boolean(latestReleaseId && dismissedBroadcastId !== latestReleaseId);

  const handleOpenReleaseNotes = () => {
    setShowReleaseNotesModal(true);
  };

  const handleMarkAllReleasesAsRead = () => {
    if (latestReleaseId) {
      setLastSeenReleaseId(latestReleaseId);
      setDismissedBroadcastId(latestReleaseId);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_LAST_SEEN_RELEASE, latestReleaseId);
        localStorage.setItem(LOCAL_STORAGE_KEY_DISMISSED_BROADCAST, latestReleaseId);
      } catch {}
    }
  };

  const handleDismissBroadcast = () => {
    if (latestReleaseId) {
      setDismissedBroadcastId(latestReleaseId);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_DISMISSED_BROADCAST, latestReleaseId);
      } catch {}
    }
  };

  const [user, setUser] = useState(() => getStoredUser());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalInitialView, setAuthModalInitialView] = useState('login');
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const stored = getStoredUser();
      if (stored?.role === 'admin') return true;
      return localStorage.getItem(LOCAL_STORAGE_KEY_IS_ADMIN) === 'true';
    } catch {
      return false;
    }
  });

  const [showAdminAuthModal, setShowAdminAuthModal] = useState(false);
  const [showCloudConfigModal, setShowCloudConfigModal] = useState(false);
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [deferredPwaPrompt, setDeferredPwaPrompt] = useState(null);

  const [activeModalRecipe, setActiveModalRecipe] = useState(null);
  const [recipeToEdit, setRecipeToEdit] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const [selectedRecipeIds, setSelectedRecipeIds] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_RECIPES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Erreur lecture localStorage:', e);
    }
    return ['rec-01', 'rec-02', 'rec-03', 'rec-04', 'rec-05'];
  });

  const [portions, setPortions] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PORTIONS);
      if (saved) return parseInt(saved, 10) || 4;
    } catch (e) {
      console.error('Erreur lecture portions:', e);
    }
    return 4;
  });

  const [customItems, setCustomItems] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_CUSTOM);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Erreur lecture custom items:', e);
    }
    return [];
  });

  const [excludedIngredientKeys, setExcludedIngredientKeys] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_EXCLUDED);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Erreur lecture excluded keys:', e);
    }
    return [];
  });

  const [checkedState, setCheckedState] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_CHECKED);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Erreur lecture checked state:', e);
    }
    return {};
  });

  const fetchRecipes = async () => {
    try {
      const res = await loadRecipesFromDb();
      if (res && Array.isArray(res.recipes) && res.recipes.length > 0) {
        setRecipes(res.recipes);
      } else {
        setRecipes(RECIPES_DATA);
      }
      setIsCloudActive(Boolean(res?.isCloud));
    } catch (err) {
      console.error('Erreur lors du chargement des recettes:', err);
      setRecipes(RECIPES_DATA);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  useEffect(() => {
    const raw = window.location.hash || window.location.search;
    if (raw && raw.includes('share=')) {
      const shared = decodeShareState(raw);
      if (shared) {
        if (shared.selectedRecipeIds?.length) setSelectedRecipeIds(shared.selectedRecipeIds);
        if (shared.portions) setPortions(shared.portions);
        if (shared.customItems) setCustomItems(shared.customItems);
        if (shared.excludedKeys) setExcludedIngredientKeys(shared.excludedKeys);

        setActiveTab('menu');
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.4 } });
      }
    } else if (raw && raw.includes('favs=')) {
      const importedFavs = decodeFavoritesShare(raw);
      if (importedFavs && importedFavs.length > 0) {
        setFavoriteRecipeIds((prev) => {
          const merged = Array.from(new Set([...prev, ...importedFavs]));
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY_FAVORITES, JSON.stringify(merged));
          } catch {}
          return merged;
        });

        setActiveTab('recipes');
        setIncomingFavsMessage(
          `🎉 ${importedFavs.length} recettes coups de cœur ont été importées dans vos favoris !`
        );
        confetti({ particleCount: 85, spread: 80, origin: { y: 0.5 } });
        setTimeout(() => setIncomingFavsMessage(''), 7000);
      }
    }
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleTriggerPwaInstall = async () => {
    if (!deferredPwaPrompt) return;
    deferredPwaPrompt.prompt();
    const { outcome } = await deferredPwaPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPwaPrompt(null);
      setShowPwaModal(false);
    }
  };

  const handleUnlockAdmin = () => {
    setIsAdmin(true);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_IS_ADMIN, 'true');
    } catch {}
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.2 } });
  };

  const handleLockAdmin = () => {
    setIsAdmin(false);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_IS_ADMIN, 'false');
    } catch {}
  };

  const handleAuthSuccess = (loggedUser) => {
    setUser(loggedUser);
    if (loggedUser.role === 'admin') {
      setIsAdmin(true);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_IS_ADMIN, 'true');
      } catch {}
    }
  };

  const handleLogout = async () => {
    const defaultUser = await logoutUser();
    setUser(defaultUser);
    setIsAdmin(false);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_IS_ADMIN, 'false');
    } catch {}
  };

  const handleUpgradePlan = (planType) => {
    const updated = updateUserSubscription(planType, user);
    setUser(updated);
  };

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_RECIPES, JSON.stringify(selectedRecipeIds));
  }, [selectedRecipeIds]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PORTIONS, portions.toString());
  }, [portions]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_CHECKED, JSON.stringify(checkedState));
  }, [checkedState]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_CUSTOM, JSON.stringify(customItems));
  }, [customItems]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_EXCLUDED, JSON.stringify(excludedIngredientKeys));
  }, [excludedIngredientKeys]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_FAVORITES, JSON.stringify(favoriteRecipeIds));
  }, [favoriteRecipeIds]);

  const handleToggleFavorite = (recipeId) => {
    setFavoriteRecipeIds((prev) => {
      const isFav = prev.includes(recipeId);
      const next = isFav ? prev.filter((id) => id !== recipeId) : [...prev, recipeId];
      if (!isFav) {
        confetti({ particleCount: 25, spread: 45, origin: { y: 0.7 } });
      }
      return next;
    });
  };

  const selectedRecipes = useMemo(() => {
    return selectedRecipeIds.map((id) => recipes.find((r) => r.id === id)).filter(Boolean);
  }, [selectedRecipeIds, recipes]);

  const groceryDepartments = useMemo(() => {
    return buildGroceryList(selectedRecipes, portions, customItems, checkedState, excludedIngredientKeys);
  }, [selectedRecipes, portions, customItems, checkedState, excludedIngredientKeys]);

  const groceryStats = useMemo(() => getGroceryStats(groceryDepartments), [groceryDepartments]);

  const handleToggleRecipe = (recipeOrId) => {
    const targetId = typeof recipeOrId === 'string' ? recipeOrId : recipeOrId?.id;
    if (!targetId) return;

    setSelectedRecipeIds((prev) => {
      if (prev.includes(targetId)) {
        return prev.filter((id) => id !== targetId);
      }
      const next = [...prev, targetId];
      if (next.length === 5) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      }
      return next;
    });
  };

  const handleRemoveRecipe = (recipeId) => {
    setSelectedRecipeIds((prev) => prev.filter((id) => id !== recipeId));
  };

  const handleReorderRecipe = (index, direction) => {
    const targetIndex = index + direction;
    setSelectedRecipeIds((prev) => {
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      return updated;
    });
  };

  const handleResetMenu = () => {
    if (window.confirm('Voulez-vous réinitialiser votre sélection de repas pour la semaine ?')) {
      setSelectedRecipeIds([]);
      setCheckedState({});
    }
  };

  const handleSelectRandom5 = () => {
    const shuffled = [...recipes].sort(() => 0.5 - Math.random());
    const random5 = shuffled.slice(0, 5).map((r) => r.id);
    setSelectedRecipeIds(random5);
    confetti({ particleCount: 70, spread: 75, origin: { y: 0.5 } });
  };

  const handleSaveRecipe = async (recipeData) => {
    const res = await saveRecipeToDb(recipeData);
    if (res.success) {
      setRecipes(res.allRecipes);
      setRecipeToEdit(null);
      setIsCreatingNew(false);
      if (activeModalRecipe && activeModalRecipe.id === recipeData.id) {
        setActiveModalRecipe(res.recipe);
      }
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } else {
      alert('Erreur lors de la sauvegarde : ' + res.error);
    }
  };

  const handleDeleteRecipe = async (recipeId) => {
    const res = await deleteRecipeFromDb(recipeId);
    if (res.success) {
      setRecipes(res.allRecipes);
      setSelectedRecipeIds((prev) => prev.filter((id) => id !== recipeId));
      setRecipeToEdit(null);
      if (activeModalRecipe && activeModalRecipe.id === recipeId) {
        setActiveModalRecipe(null);
      }
    } else {
      alert('Erreur lors de la suppression.');
    }
  };

  const handleResetDefaults = async () => {
    if (
      window.confirm(
        "Voulez-vous synchroniser et restaurer l'intégralité des 50 recettes du catalogue officiel dans la base de données ?"
      )
    ) {
      const reset = await resetAllRecipesToDefaults();
      setRecipes(reset);
      setShowCloudConfigModal(false);
      alert('Les 50 recettes du catalogue ont été synchronisées et restaurées avec succès.');
    }
  };

  const handleToggleItemCheck = (itemKey) => {
    setCheckedState((prev) => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  const handleToggleAllDept = (deptId, targetChecked) => {
    const dept = groceryDepartments[deptId];
    if (!dept) return;
    setCheckedState((prev) => {
      const next = { ...prev };
      dept.items.forEach((item) => {
        next[item.key] = targetChecked;
      });
      return next;
    });
  };

  const handleAddCustomItem = (newItem) => {
    setCustomItems((prev) => [...prev, newItem]);
  };

  const handleAddDealToGrocery = (deal) => {
    const newItem = {
      id: `deal-${Date.now()}-${deal.id}`,
      name: deal.name,
      quantity: 1,
      unit: deal.unit?.includes('/') ? deal.unit.split('/')[0].trim() : 'unité',
      department: deal.department || 'non_perissable',
      storeBadge: `${deal.storeName} (${deal.promoPrice} $)`,
      promoPrice: deal.promoPrice,
      isDeal: true
    };
    setCustomItems((prev) => [...prev, newItem]);
  };

  const handleRemoveCustomItem = (itemId) => {
    setCustomItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const isPremiumUser = Boolean(isAdmin || user?.plan === 'premium');

  const handleSelectTab = (tabId) => {
    if ((tabId === 'menu' || tabId === 'grocery') && !isPremiumUser) {
      setShowSubscriptionModal(true);
      return;
    }
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      {incomingFavsMessage && (
        <div className="dark-floating-toast animate-fade-in" id="toast-shared-favs">
          <span>{incomingFavsMessage}</span>
          <button
            type="button"
            className="toast-close-x"
            onClick={() => setIncomingFavsMessage('')}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
      )}

      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        selectedCount={selectedRecipeIds.length}
        groceryStats={groceryStats}
        dealsCount={WEEKLY_DEALS_DATA.length}
        portions={portions}
        setPortions={setPortions}
        isAdmin={isAdmin}
        user={user}
        onOpenNewRecipe={() => setIsCreatingNew(true)}
        onOpenSubscription={() => setShowSubscriptionModal(true)}
        onOpenReleaseNotes={handleOpenReleaseNotes}
        hasUnreadReleaseNotes={hasUnreadReleaseNotes}
        activeReleaseNotes={activeReleaseNotes}
        showBroadcastBanner={showBroadcastBanner}
        onDismissBroadcast={handleDismissBroadcast}
      />

      <main className="app-main-shell">
        <div className="app-content-container">
          {activeTab === 'recipes' && (
            <Step1Selection
              recipes={recipes}
              selectedRecipes={selectedRecipes}
              favoriteRecipeIds={favoriteRecipeIds}
              onToggleFavorite={handleToggleFavorite}
              onShareFavorites={shareFavorites}
              onToggleRecipe={handleToggleRecipe}
              onSelectRandom5={handleSelectRandom5}
              onResetMenu={handleResetMenu}
              onViewRecipe={(r) => setActiveModalRecipe(r)}
              onEditRecipe={(r) => setRecipeToEdit(r)}
              isAdmin={isAdmin}
              onNextStep={() => handleSelectTab('menu')}
            />
          )}

          {activeTab === 'menu' && (
            <Step2WeeklyMenu
              selectedRecipes={selectedRecipes}
              portions={portions}
              favoriteRecipeIds={favoriteRecipeIds}
              onToggleFavorite={handleToggleFavorite}
              onRemoveRecipe={handleRemoveRecipe}
              onReorderRecipe={handleReorderRecipe}
              onResetMenu={handleResetMenu}
              onViewRecipe={(r) => setActiveModalRecipe(r)}
              onGoToStep1={() => handleSelectTab('recipes')}
              onNextStep={() => handleSelectTab('grocery')}
              onShareMenu={() =>
                shareMenuAndGrocery({
                  selectedRecipeIds,
                  portions,
                  customItems,
                  excludedKeys: excludedIngredientKeys
                })
              }
            />
          )}

          {activeTab === 'grocery' && (
            <Step3GroceryList
              groceryDepartments={groceryDepartments}
              groceryStats={groceryStats}
              onToggleItemCheck={handleToggleItemCheck}
              onToggleAllDept={handleToggleAllDept}
              onResetAllChecks={() => setCheckedState({})}
              onAddCustomItem={handleAddCustomItem}
              onRemoveCustomItem={handleRemoveCustomItem}
              onToggleExcludeItem={(itemKey) => {
                setExcludedIngredientKeys((prev) =>
                  prev.includes(itemKey) ? prev.filter((k) => k !== itemKey) : [...prev, itemKey]
                );
              }}
              onShareMenu={() =>
                shareMenuAndGrocery({
                  selectedRecipeIds,
                  portions,
                  customItems,
                  excludedKeys: excludedIngredientKeys
                })
              }
              portions={portions}
              selectedRecipes={selectedRecipes}
              subTab={grocerySubTab}
              onChangeSubTab={setGrocerySubTab}
            />
          )}

          {activeTab === 'deals' && (
            <StepRabaisSemaine
              recipes={recipes}
              selectedRecipeIds={selectedRecipeIds}
              onToggleSelectRecipe={handleToggleRecipe}
              onAddDealToGrocery={handleAddDealToGrocery}
              onOpenRecipeDetail={(r) => setActiveModalRecipe(r)}
              onGoToMenu={() => handleSelectTab('menu')}
            />
          )}

          {activeTab === 'account' && (
            <AccountView
              user={user}
              isAdmin={isAdmin}
              isCloudActive={isCloudActive}
              portions={portions}
              setPortions={setPortions}
              selectedCount={selectedRecipeIds.length}
              hasUnreadReleaseNotes={hasUnreadReleaseNotes}
              onOpenAuth={(view) => {
                setAuthModalInitialView(view || 'login');
                setShowAuthModal(true);
              }}
              onLogout={handleLogout}
              onOpenSubscription={() => setShowSubscriptionModal(true)}
              onOpenPwaModal={() => setShowPwaModal(true)}
              onOpenReleaseNotes={handleOpenReleaseNotes}
              onOpenCloudConfig={() => setShowCloudConfigModal(true)}
              onOpenAdminAuth={() => setShowAdminAuthModal(true)}
              onLockAdmin={handleLockAdmin}
              onOpenNewRecipe={() => setIsCreatingNew(true)}
              onResetMenu={handleResetMenu}
            />
          )}
        </div>
      </main>

      {/* Modals & Bottom Sheets */}
      {activeModalRecipe && (
        <RecipeDetailModal
          recipe={activeModalRecipe}
          portions={portions}
          isSelected={selectedRecipeIds.includes(activeModalRecipe.id)}
          isFavorite={favoriteRecipeIds.includes(activeModalRecipe.id)}
          onToggleFavorite={handleToggleFavorite}
          onToggleSelect={handleToggleRecipe}
          onEditRecipe={(r) => setRecipeToEdit(r)}
          isAdmin={isAdmin}
          onClose={() => setActiveModalRecipe(null)}
        />
      )}

      {isAdmin && (recipeToEdit || isCreatingNew) && (
        <RecipeEditorModal
          recipeToEdit={recipeToEdit}
          onSaveRecipe={handleSaveRecipe}
          onDeleteRecipe={handleDeleteRecipe}
          onClose={() => {
            setRecipeToEdit(null);
            setIsCreatingNew(false);
          }}
        />
      )}

      {showAdminAuthModal && (
        <AdminAuthModal
          isOpen={showAdminAuthModal}
          onUnlockSuccess={handleUnlockAdmin}
          onClose={() => setShowAdminAuthModal(false)}
        />
      )}

      {isAdmin && showCloudConfigModal && (
        <CloudConfigModal
          isCloudActive={isCloudActive}
          onConfigUpdated={fetchRecipes}
          onResetDefaults={handleResetDefaults}
          onClose={() => setShowCloudConfigModal(false)}
        />
      )}

      <PwaInstallModal
        isOpen={showPwaModal}
        onClose={() => setShowPwaModal(false)}
        deferredPrompt={deferredPwaPrompt}
        onTriggerInstall={handleTriggerPwaInstall}
      />

      {showReleaseNotesModal && (
        <ReleaseNotesModal
          releaseNotes={RELEASE_NOTES_DATA}
          onClose={() => setShowReleaseNotesModal(false)}
          onMarkAllAsRead={handleMarkAllReleasesAsRead}
        />
      )}

      <AuthModal
        isOpen={showAuthModal}
        initialView={authModalInitialView}
        onAuthSuccess={handleAuthSuccess}
        onClose={() => setShowAuthModal(false)}
      />

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        currentUser={user}
        onUpgradePlan={handleUpgradePlan}
        onOpenAuth={(view) => {
          setAuthModalInitialView(view || 'register');
          setShowAuthModal(true);
        }}
        onClose={() => setShowSubscriptionModal(false)}
      />
    </div>
  );
}
