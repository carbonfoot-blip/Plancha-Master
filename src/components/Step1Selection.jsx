import React, { useState, useMemo } from 'react';
import {
  Search,
  Flame,
  Clock,
  SlidersHorizontal,
  Sparkles,
  Plus,
  Check,
  ArrowRight,
  ShieldAlert,
  RotateCcw,
  Edit2,
  Tag,
  Heart,
  Share2,
  X
} from 'lucide-react';
import { PROTEIN_TYPES, COOKING_MODES, TIME_CATEGORIES, ALLERGENS_LIST } from '../data/recipes';
import { WEEKLY_DEALS_DATA } from '../data/weeklyDeals';

function getProteinSemanticClass(proteinType = '') {
  const p = proteinType.toLowerCase();
  if (p.includes('poisson') || p.includes('saumon') || p.includes('fruit') || p.includes('crevette')) {
    return 'sem-badge-cyan';
  }
  if (p.includes('végé') || p.includes('tofu') || p.includes('légum')) {
    return 'sem-badge-emerald';
  }
  return 'sem-badge-fire';
}

export default function Step1Selection({
  recipes,
  selectedRecipes,
  favoriteRecipeIds = [],
  onToggleFavorite,
  onShareFavorites,
  onToggleRecipe,
  onSelectRandom5,
  onResetMenu,
  onViewRecipe,
  onEditRecipe,
  isAdmin,
  onNextStep
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProtein, setSelectedProtein] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');
  const [selectedTime, setSelectedTime] = useState('all');
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyNewWeekly, setOnlyNewWeekly] = useState(false);
  const [favShareCopied, setFavShareCopied] = useState(false);
  const [excludedAllergens, setExcludedAllergens] = useState([]);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);

  const saleRecipeIds = useMemo(() => {
    const ids = new Set();
    recipes.forEach((recipe) => {
      const proteinTypeStr = (recipe.proteinType || '').toLowerCase();
      const recipeTitleStr = (recipe.title || '').toLowerCase();
      const primaryMeat = recipe.ingredients?.find((i) => i.department === 'viandes')?.name?.toLowerCase() || '';

      const onSale = WEEKLY_DEALS_DATA.some((deal) =>
        deal.matchedKeywords.some((keyword) => {
          const kw = keyword.toLowerCase().trim();
          if (kw.length < 3) return false;
          return proteinTypeStr.includes(kw) || primaryMeat.includes(kw) || recipeTitleStr.includes(kw);
        })
      );
      if (onSale) ids.add(recipe.id);
    });
    return ids;
  }, [recipes]);

  const isNewWeeklyRecipe = (recipe) =>
    Boolean(recipe?.isNewWeekly || recipe?.tags?.includes('Nouveauté Semaine'));

  const toggleAllergenExclusion = (allergen) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedProtein('all');
    setSelectedMode('all');
    setSelectedTime('all');
    setOnlyNewWeekly(false);
    setOnlyOnSale(false);
    setOnlyFavorites(false);
    setExcludedAllergens([]);
  };

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = recipes.filter((recipe) => {
      if (onlyNewWeekly && !isNewWeeklyRecipe(recipe)) return false;
      if (onlyFavorites && !favoriteRecipeIds.includes(recipe.id)) return false;
      if (onlyOnSale && !saleRecipeIds.has(recipe.id)) return false;

      if (q) {
        const matchTitle = recipe.title.toLowerCase().includes(q);
        const matchDesc = (recipe.description || '').toLowerCase().includes(q);
        const matchIng = recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchIng) return false;
      }

      if (selectedProtein !== 'all' && recipe.proteinType !== selectedProtein) return false;

      if (selectedMode !== 'all') {
        if (selectedMode === 'plancha' && recipe.cookingMode !== 'plancha' && recipe.cookingMode !== 'mixte') return false;
        if (selectedMode === 'rapide' && recipe.cookingMode !== 'rapide' && recipe.cookingMode !== 'mixte') return false;
        if (selectedMode === 'mixte' && recipe.cookingMode !== 'mixte') return false;
      }

      if (selectedTime !== 'all' && recipe.timeCategory !== selectedTime) return false;

      if (excludedAllergens.length > 0 && recipe.allergens) {
        if (recipe.allergens.some((alg) => excludedAllergens.includes(alg))) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const aIsNew = isNewWeeklyRecipe(a) ? 1 : 0;
      const bIsNew = isNewWeeklyRecipe(b) ? 1 : 0;
      return bIsNew - aIsNew;
    });
  }, [
    recipes,
    searchQuery,
    onlyNewWeekly,
    onlyFavorites,
    favoriteRecipeIds,
    onlyOnSale,
    saleRecipeIds,
    selectedProtein,
    selectedMode,
    selectedTime,
    excludedAllergens
  ]);

  const selectedIdsSet = useMemo(() => new Set(selectedRecipes.map((r) => r.id)), [selectedRecipes]);
  const selectedCount = selectedRecipes.length;
  const favoriteCount = useMemo(
    () => recipes.filter((r) => favoriteRecipeIds.includes(r.id)).length,
    [recipes, favoriteRecipeIds]
  );
  const newWeeklyCount = useMemo(() => recipes.filter(isNewWeeklyRecipe).length, [recipes]);
  const activeAdvancedCount =
    (selectedProtein !== 'all' ? 1 : 0) +
    (selectedTime !== 'all' ? 1 : 0) +
    excludedAllergens.length;

  return (
    <div className="screen-container animate-fade-in" id="step-1-selection-screen">
      {/* Compact Weekly Progress & Magic Action Card */}
      <section className="pm-card progress-strip-card">
        <div className="progress-strip-top">
          <div className="progress-strip-info">
            <span className="progress-strip-label">Menu de la semaine</span>
            <span className="progress-strip-count tabular-nums" id="selection-counter-display">
              {selectedCount} / 5 repas
            </span>
          </div>

          <div className="progress-strip-actions">
            <button
              type="button"
              id="btn-magic-random-menu"
              className="btn-pill-violet"
              onClick={onSelectRandom5}
              title="Composer 5 repas variés automatiquement"
            >
              <Sparkles size={15} />
              <span>5 repas auto</span>
            </button>

            {selectedCount > 0 && onResetMenu && (
              <button
                type="button"
                className="btn-icon-ghost"
                onClick={onResetMenu}
                title="Vider la sélection"
                aria-label="Vider la sélection"
                id="btn-hero-reset"
              >
                <RotateCcw size={16} />
              </button>
            )}

            {selectedCount > 0 && (
              <button
                type="button"
                id="btn-goto-step2-top"
                className="btn-pill-accent"
                onClick={onNextStep}
              >
                <span>Menu</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>

        <div className="slim-progress-track">
          <div
            className={`slim-progress-fill ${selectedCount >= 5 ? 'is-complete' : ''}`}
            style={{ width: `${Math.min(100, (selectedCount / 5) * 100)}%` }}
          />
        </div>
      </section>

      {/* Search & Horizontal Filter Pills */}
      <section className="filter-bar-stack" id="main-search-filter-toolbar">
        <div className="search-input-wrap">
          <Search className="search-input-icon" size={18} />
          <input
            type="text"
            id="search-recipes-input"
            className="dark-search-input"
            placeholder="Rechercher recette ou ingrédient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer la recherche"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="horizontal-pills-scroll" role="toolbar" aria-label="Filtres rapides">
          <button
            type="button"
            id="btn-toggle-advanced-filters"
            className={`filter-chip ${showFiltersDrawer || activeAdvancedCount > 0 ? 'is-active-accent' : ''}`}
            onClick={() => setShowFiltersDrawer((prev) => !prev)}
          >
            <SlidersHorizontal size={15} />
            <span>Filtres</span>
            {activeAdvancedCount > 0 && (
              <span className="chip-count-dot tabular-nums">{activeAdvancedCount}</span>
            )}
          </button>

          <button
            type="button"
            id="btn-filter-only-deals"
            className={`filter-chip ${onlyOnSale ? 'is-active-rose' : ''}`}
            onClick={() => setOnlyOnSale(!onlyOnSale)}
          >
            <Tag size={14} />
            <span>En rabais ({saleRecipeIds.size})</span>
          </button>

          <button
            type="button"
            id="btn-filter-only-favorites"
            className={`filter-chip ${onlyFavorites ? 'is-active-rose' : ''}`}
            onClick={() => setOnlyFavorites(!onlyFavorites)}
          >
            <Heart size={14} className={onlyFavorites ? 'fill-current' : ''} />
            <span>Favoris ({favoriteCount})</span>
          </button>

          {newWeeklyCount > 0 && (
            <button
              type="button"
              id="btn-filter-only-new-weekly"
              className={`filter-chip ${onlyNewWeekly ? 'is-active-violet' : ''}`}
              onClick={() => setOnlyNewWeekly(!onlyNewWeekly)}
            >
              <Sparkles size={14} />
              <span>Nouveautés ({newWeeklyCount})</span>
            </button>
          )}

          {COOKING_MODES.filter((m) => m.id !== 'all').map((mode) => (
            <button
              key={mode.id}
              type="button"
              id={`filter-mode-${mode.id}`}
              className={`filter-chip ${selectedMode === mode.id ? 'is-active-accent' : ''}`}
              onClick={() => setSelectedMode(selectedMode === mode.id ? 'all' : mode.id)}
            >
              {mode.label}
            </button>
          ))}

          {favoriteCount > 0 && onShareFavorites && (
            <button
              type="button"
              id="btn-share-favorites-pill"
              className={`filter-chip ${favShareCopied ? 'is-active-emerald' : ''}`}
              onClick={async () => {
                const res = await onShareFavorites(favoriteRecipeIds);
                if (res && res.method === 'clipboard') {
                  setFavShareCopied(true);
                  setTimeout(() => setFavShareCopied(false), 3000);
                }
              }}
              title="Partager vos recettes favorites"
            >
              {favShareCopied ? <Check size={14} /> : <Share2 size={14} />}
              <span>{favShareCopied ? 'Copié' : 'Partager favoris'}</span>
            </button>
          )}
        </div>

        {/* Collapsible Advanced Filters Drawer */}
        {showFiltersDrawer && (
          <div className="pm-card advanced-drawer animate-fade-in" id="advanced-filters-section">
            <div className="drawer-group">
              <span className="drawer-group-label">Protéine</span>
              <div className="drawer-chips-wrap">
                <button
                  type="button"
                  className={`mini-chip ${selectedProtein === 'all' ? 'is-active' : ''}`}
                  onClick={() => setSelectedProtein('all')}
                >
                  Toutes
                </button>
                {PROTEIN_TYPES.map((prot) => (
                  <button
                    key={prot}
                    type="button"
                    className={`mini-chip ${selectedProtein === prot ? 'is-active' : ''}`}
                    onClick={() => setSelectedProtein(prot)}
                  >
                    {prot}
                  </button>
                ))}
              </div>
            </div>

            <div className="drawer-group">
              <span className="drawer-group-label">Temps</span>
              <div className="drawer-chips-wrap">
                <button
                  type="button"
                  className={`mini-chip ${selectedTime === 'all' ? 'is-active' : ''}`}
                  onClick={() => setSelectedTime('all')}
                >
                  Tous
                </button>
                {TIME_CATEGORIES.map((time) => (
                  <button
                    key={time.id}
                    type="button"
                    className={`mini-chip ${selectedTime === time.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedTime(time.id)}
                  >
                    {time.icon} {time.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="drawer-group">
              <span className="drawer-group-label">
                <ShieldAlert size={14} /> Exclure allergènes
              </span>
              <div className="drawer-chips-wrap">
                {ALLERGENS_LIST.map((alg) => {
                  const isExcluded = excludedAllergens.includes(alg);
                  return (
                    <button
                      key={alg}
                      type="button"
                      className={`mini-chip ${isExcluded ? 'is-excluded' : ''}`}
                      onClick={() => toggleAllergenExclusion(alg)}
                    >
                      {isExcluded ? `✕ Sans ${alg}` : alg}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="drawer-footer">
              <button type="button" className="btn-text-muted" onClick={resetFilters}>
                <RotateCcw size={14} />
                <span>Réinitialiser</span>
              </button>
              <button
                type="button"
                className="btn-pill-accent"
                onClick={() => setShowFiltersDrawer(false)}
              >
                Voir {filteredRecipes.length} recettes
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Results Count */}
      <div className="results-meta-row">
        <span className="results-count tabular-nums">
          <strong>{filteredRecipes.length}</strong> recette{filteredRecipes.length > 1 ? 's' : ''}
        </span>
        {(searchQuery || selectedProtein !== 'all' || selectedMode !== 'all' || selectedTime !== 'all' || onlyOnSale || onlyFavorites || onlyNewWeekly || excludedAllergens.length > 0) && (
          <button type="button" className="btn-text-accent" onClick={resetFilters}>
            Effacer filtres
          </button>
        )}
      </div>

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="pm-card empty-state-card">
          <p className="empty-state-heading">
            {onlyFavorites ? 'Aucun favori enregistré' : 'Aucune recette trouvée'}
          </p>
          <p className="empty-state-sub">
            {onlyFavorites
              ? 'Touchez le cœur sur une recette pour la retrouver ici.'
              : 'Essayez de modifier ou réinitialiser vos filtres.'}
          </p>
          <button type="button" className="btn-secondary-dark" onClick={resetFilters}>
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="cards-grid-3col">
          {filteredRecipes.map((recipe) => {
            const selected = selectedIdsSet.has(recipe.id);
            const isFav = favoriteRecipeIds.includes(recipe.id);
            const isSale = saleRecipeIds.has(recipe.id);
            const isNew = isNewWeeklyRecipe(recipe);

            return (
              <article
                key={recipe.id}
                id={`recipe-card-${recipe.id}`}
                className={`pm-card recipe-card-dark ${selected ? 'is-selected' : ''}`}
              >
                {/* Image & Floating Badges */}
                <div
                  className="recipe-card-media"
                  onClick={() => onViewRecipe(recipe)}
                  role="button"
                  tabIndex={0}
                >
                  <img
                    src={recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'}
                    alt={recipe.title}
                    loading="lazy"
                    className="recipe-card-img"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="recipe-card-scrim" />

                  <div className="recipe-badges-tl">
                    <span className={`sem-badge ${getProteinSemanticClass(recipe.proteinType)}`}>
                      {recipe.proteinType}
                    </span>
                    {isSale && (
                      <span className="sem-badge sem-badge-rose">Rabais</span>
                    )}
                    {isNew && (
                      <span className="sem-badge sem-badge-violet">Nouveau</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className={`btn-fav-overlay ${isFav ? 'is-fav' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onToggleFavorite) onToggleFavorite(recipe.id);
                    }}
                    aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    id={`btn-fav-${recipe.id}`}
                  >
                    <Heart size={18} className={isFav ? 'fill-current' : ''} />
                  </button>
                </div>

                {/* Scannable Card Body */}
                <div className="recipe-card-content">
                  <h3
                    className="recipe-card-title"
                    onClick={() => onViewRecipe(recipe)}
                    role="button"
                    tabIndex={0}
                  >
                    {recipe.title}
                  </h3>

                  <div className="recipe-meta-pills tabular-nums">
                    <span className="meta-pill">
                      <Clock size={13} />
                      {recipe.prepTime + recipe.cookTime} min
                    </span>
                    <span className="meta-pill">
                      <Flame size={13} className="text-accent" />
                      {recipe.calories} kcal
                    </span>
                    <span className="meta-pill">
                      {recipe.macros?.proteins || 35}g prot.
                    </span>
                  </div>

                  <div className="recipe-card-actions">
                    <button
                      type="button"
                      id={`btn-select-${recipe.id}`}
                      className={`btn-toggle-menu ${selected ? 'is-selected' : ''}`}
                      onClick={() => onToggleRecipe(recipe)}
                    >
                      {selected ? (
                        <>
                          <Check size={17} />
                          <span>Au menu</span>
                        </>
                      ) : (
                        <>
                          <Plus size={17} />
                          <span>Ajouter</span>
                        </>
                      )}
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        className="btn-icon-surface"
                        onClick={() => onEditRecipe(recipe)}
                        id={`btn-edit-${recipe.id}`}
                        title="Modifier la recette"
                        aria-label="Modifier la recette"
                      >
                        <Edit2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
