import React, { useState, useMemo } from 'react';
import {
  GROCERY_STORES,
  DEAL_CATEGORIES,
  WEEKLY_DEALS_DATA,
  findMatchingRecipesForDeal,
  getCurrentWeekCycleInfo
} from '../data/weeklyDeals';
import {
  Search,
  ShoppingCart,
  ChefHat,
  ExternalLink,
  Check,
  Sparkles,
  Plus,
  X,
  Calendar,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function StepRabaisSemaine({
  recipes = [],
  selectedRecipeIds = [],
  onToggleSelectRecipe,
  onAddDealToGrocery,
  onOpenRecipeDetail,
  onGoToMenu
}) {
  const [selectedStore, setSelectedStore] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDealModal, setActiveDealModal] = useState(null);
  const [addedDealIds, setAddedDealIds] = useState(new Set());
  const [showFlyersLinks, setShowFlyersLinks] = useState(false);

  const weekInfo = useMemo(() => getCurrentWeekCycleInfo(), []);

  const filteredDeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WEEKLY_DEALS_DATA.filter((deal) => {
      const matchesStore = selectedStore === 'all' || deal.store === selectedStore;
      const matchesCategory = selectedCategory === 'all' || deal.category === selectedCategory;
      const matchesSearch =
        !q ||
        deal.name.toLowerCase().includes(q) ||
        deal.storeName.toLowerCase().includes(q) ||
        deal.matchedKeywords.some((k) => k.toLowerCase().includes(q));

      return matchesStore && matchesCategory && matchesSearch;
    });
  }, [selectedStore, selectedCategory, searchQuery]);

  const handleAddDeal = (deal) => {
    if (onAddDealToGrocery) {
      onAddDealToGrocery(deal);
      setAddedDealIds((prev) => new Set([...prev, deal.id]));
      setTimeout(() => {
        setAddedDealIds((prev) => {
          const next = new Set(prev);
          next.delete(deal.id);
          return next;
        });
      }, 2200);
    }
  };

  const handleSmartPlan = () => {
    const dealsKeywords = WEEKLY_DEALS_DATA.flatMap((d) => d.matchedKeywords || []);
    const scoredRecipes = recipes.map((recipe) => {
      const text = `${recipe.title} ${recipe.proteinType} ${recipe.ingredients?.map((i) => i.name).join(' ') || ''}`.toLowerCase();
      let score = 0;
      dealsKeywords.forEach((k) => {
        if (k && k.length >= 3 && text.includes(k.toLowerCase())) score += 1;
      });
      return { recipe, score };
    });

    scoredRecipes.sort((a, b) => b.score - a.score);
    const top5 = scoredRecipes.slice(0, 5).map((s) => s.recipe);

    top5.forEach((recipe) => {
      if (!selectedRecipeIds.includes(recipe.id)) {
        onToggleSelectRecipe(recipe);
      }
    });

    if (onGoToMenu) onGoToMenu();
  };

  return (
    <div className="screen-container animate-fade-in" id="step-rabais-screen">
      {/* Compact Weekly Deals Header Card */}
      <section className="pm-card deals-top-card">
        <div className="deals-top-meta">
          <span className="sem-badge sem-badge-violet">
            <Calendar size={12} /> {weekInfo.label}
          </span>
          <span className="deals-cycle-hint">Jeudi au Mercredi • QC</span>
        </div>

        <div className="deals-top-actions">
          <button
            type="button"
            className="btn-accent-primary"
            onClick={handleSmartPlan}
            id="btn-plan-rabais-5repas"
          >
            <Sparkles size={16} />
            <span>Menu 5 repas éco</span>
          </button>

          <button
            type="button"
            className="btn-secondary-dark"
            onClick={() => setShowFlyersLinks((prev) => !prev)}
          >
            <span>Circulaires</span>
            {showFlyersLinks ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>

        {showFlyersLinks && (
          <div className="flyers-links-strip animate-fade-in">
            <a href="https://www.circulaires.com/super-c/" target="_blank" rel="noopener noreferrer" className="filter-chip">
              Super C <ExternalLink size={12} />
            </a>
            <a href="https://www.circulaires.com/maxi/" target="_blank" rel="noopener noreferrer" className="filter-chip">
              Maxi <ExternalLink size={12} />
            </a>
            <a href="https://www.circulaires.com/iga/" target="_blank" rel="noopener noreferrer" className="filter-chip">
              IGA <ExternalLink size={12} />
            </a>
            <a href="https://www.circulaires.com/metro/" target="_blank" rel="noopener noreferrer" className="filter-chip">
              Metro <ExternalLink size={12} />
            </a>
            <a href="https://www.circulaires.com/walmart/" target="_blank" rel="noopener noreferrer" className="filter-chip">
              Walmart <ExternalLink size={12} />
            </a>
          </div>
        )}
      </section>

      {/* Search & Horizontal Store / Category Pills */}
      <section className="filter-bar-stack">
        <div className="search-input-wrap">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            className="dark-search-input"
            placeholder="Rechercher un rabais (poulet, bœuf, saumon...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="horizontal-pills-scroll" aria-label="Filtrer par épicerie">
          {GROCERY_STORES.map((store) => (
            <button
              key={store.id}
              type="button"
              className={`filter-chip ${selectedStore === store.id ? 'is-active-violet' : ''}`}
              onClick={() => setSelectedStore(store.id)}
            >
              <span>{store.icon}</span>
              <span>{store.name}</span>
            </button>
          ))}
        </div>

        <div className="horizontal-pills-scroll" aria-label="Filtrer par rayon">
          {DEAL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`filter-chip ${selectedCategory === cat.id ? 'is-active-accent' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Deals Cards Grid */}
      {filteredDeals.length === 0 ? (
        <div className="pm-card empty-state-card">
          <p className="empty-state-heading">Aucun rabais trouvé</p>
          <button
            type="button"
            className="btn-secondary-dark"
            onClick={() => {
              setSelectedStore('all');
              setSelectedCategory('all');
              setSearchQuery('');
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="cards-grid-3col">
          {filteredDeals.map((deal) => {
            const matchingRecipes = findMatchingRecipesForDeal(deal, recipes);
            const isAdded = addedDealIds.has(deal.id);

            return (
              <article
                key={deal.id}
                className={`pm-card deal-card-dark ${deal.isTopDeal ? 'is-top-deal' : ''}`}
              >
                <div className="deal-media-wrap">
                  <img
                    src={deal.image}
                    alt={deal.name}
                    className="recipe-card-img"
                    loading="lazy"
                  />
                  <div className="recipe-card-scrim" />

                  <div className="recipe-badges-tl">
                    <span className="sem-badge sem-badge-violet">{deal.storeName}</span>
                    {deal.discount && (
                      <span className="sem-badge sem-badge-rose tabular-nums">{deal.discount}</span>
                    )}
                    {deal.isTopDeal && (
                      <span className="sem-badge sem-badge-fire">Vedette</span>
                    )}
                  </div>
                </div>

                <div className="recipe-card-content">
                  <h3 className="recipe-card-title">{deal.name}</h3>

                  <div className="deal-price-row tabular-nums">
                    <span className="deal-price-big">{deal.promoPrice} $</span>
                    <span className="deal-price-unit">/ {deal.unit}</span>
                    {deal.originalPrice && (
                      <span className="deal-price-old">Rég. {deal.originalPrice}</span>
                    )}
                  </div>

                  <div className="recipe-card-actions">
                    <button
                      type="button"
                      className={`btn-toggle-menu ${isAdded ? 'is-selected' : ''}`}
                      onClick={() => handleAddDeal(deal)}
                      id={`btn-add-deal-${deal.id}`}
                    >
                      {isAdded ? (
                        <>
                          <Check size={16} />
                          <span>Ajouté</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={16} />
                          <span>+ Épicerie</span>
                        </>
                      )}
                    </button>

                    {matchingRecipes.length > 0 && (
                      <button
                        type="button"
                        className="btn-secondary-dark btn-compact"
                        onClick={() => setActiveDealModal({ deal, matchingRecipes })}
                      >
                        <ChefHat size={15} />
                        <span className="tabular-nums">{matchingRecipes.length}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Sheet / Modal: Matching Recipes for Deal */}
      {activeDealModal && (
        <div className="sheet-backdrop" onClick={() => setActiveDealModal(null)} role="dialog" aria-modal="true">
          <div className="sheet-panel sheet-panel-md animate-pop-in" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-drag-handle" />
            <div className="sheet-header">
              <div>
                <span className="sem-badge sem-badge-violet">{activeDealModal.deal.storeName}</span>
                <h3 className="sheet-title" style={{ marginTop: '0.35rem' }}>
                  {activeDealModal.deal.name} ({activeDealModal.deal.promoPrice} $)
                </h3>
              </div>
              <button
                type="button"
                className="btn-sheet-close"
                onClick={() => setActiveDealModal(null)}
                aria-label="Fermer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="deal-recipes-sheet-list">
              {activeDealModal.matchingRecipes.map((recipe) => {
                const isSelected = selectedRecipeIds.includes(recipe.id);
                return (
                  <div key={recipe.id} className="deal-recipe-sheet-row">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="deal-sheet-thumb"
                      onClick={() => onOpenRecipeDetail && onOpenRecipeDetail(recipe)}
                    />
                    <div
                      className="deal-sheet-info"
                      onClick={() => onOpenRecipeDetail && onOpenRecipeDetail(recipe)}
                      role="button"
                      tabIndex={0}
                    >
                      <span className="grocery-item-name">{recipe.title}</span>
                      <span className="grocery-item-sub tabular-nums">
                        {recipe.proteinType} • {recipe.prepTime + recipe.cookTime} min
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`btn-mini-select ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => onToggleSelectRecipe(recipe)}
                    >
                      {isSelected ? <Check size={16} /> : <Plus size={16} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
