import React, { useState } from 'react';
import {
  Flame,
  Clock,
  Trash2,
  ArrowRight,
  Plus,
  ChefHat,
  Thermometer,
  ShieldCheck,
  Share2,
  Check,
  Heart,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

const DAYS_OF_WEEK = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export default function Step2WeeklyMenu({
  selectedRecipes,
  portions,
  favoriteRecipeIds = [],
  onToggleFavorite,
  onRemoveRecipe,
  onReorderRecipe,
  onResetMenu,
  onViewRecipe,
  onGoToStep1,
  onNextStep,
  onShareMenu
}) {
  const [shareCopied, setShareCopied] = useState(false);
  const [showPlanchaGuide, setShowPlanchaGuide] = useState(false);

  const handleShare = async () => {
    if (onShareMenu) {
      const res = await onShareMenu();
      if (res && res.method === 'clipboard') {
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 3000);
      }
    }
  };

  return (
    <div className="screen-container animate-fade-in" id="step-2-weekly-menu-screen">
      {/* Compact Top Actions Bar */}
      {selectedRecipes.length > 0 && (
        <div className="action-strip-row">
          <div className="action-strip-left">
            <button
              type="button"
              className={`btn-secondary-dark ${shareCopied ? 'is-success-outline' : ''}`}
              onClick={handleShare}
              id="btn-share-menu"
            >
              {shareCopied ? <Check size={16} /> : <Share2 size={16} />}
              <span>{shareCopied ? 'Lien copié' : 'Partager'}</span>
            </button>

            {onResetMenu && (
              <button
                type="button"
                className="btn-icon-surface"
                onClick={onResetMenu}
                title="Vider le menu"
                aria-label="Vider le menu"
                id="btn-menu-reset-all"
              >
                <RotateCcw size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            id="btn-goto-grocery-top"
            className="btn-accent-primary"
            onClick={onNextStep}
          >
            <span>Liste d'épicerie</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {selectedRecipes.length === 0 ? (
        <div className="pm-card empty-state-card">
          <ChefHat size={40} className="text-accent" />
          <h2 className="empty-state-heading">Votre menu est vide</h2>
          <p className="empty-state-sub">
            Sélectionnez vos repas dans le catalogue pour planifier votre semaine et générer votre liste d'épicerie.
          </p>
          <button
            type="button"
            className="btn-accent-primary"
            onClick={onGoToStep1}
            id="btn-back-to-step1-empty"
          >
            <Plus size={17} />
            <span>Choisir mes recettes</span>
          </button>
        </div>
      ) : (
        <>
          {/* Day-by-Day Cards Grid */}
          <div className="cards-grid-2col">
            {selectedRecipes.map((recipe, index) => {
              const dayName = DAYS_OF_WEEK[index] || `Repas ${index + 1}`;
              const isFav = favoriteRecipeIds.includes(recipe.id);

              return (
                <article key={recipe.id} className="pm-card day-card-dark" id={`day-card-${index + 1}`}>
                  <div className="day-card-top">
                    <div className="day-pill-group">
                      <span className="day-index-badge tabular-nums">J{index + 1}</span>
                      <span className="day-label-name">{dayName}</span>
                    </div>

                    <div className="day-card-controls">
                      {onReorderRecipe && selectedRecipes.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="btn-mini-touch"
                            onClick={() => onReorderRecipe(index, -1)}
                            disabled={index === 0}
                            aria-label="Monter d'un jour"
                            title="Monter"
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-mini-touch"
                            onClick={() => onReorderRecipe(index, 1)}
                            disabled={index === selectedRecipes.length - 1}
                            aria-label="Descendre d'un jour"
                            title="Descendre"
                          >
                            <ArrowDown size={15} />
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        className={`btn-mini-touch ${isFav ? 'is-fav-text' : ''}`}
                        onClick={() => onToggleFavorite && onToggleFavorite(recipe.id)}
                        aria-label="Favori"
                      >
                        <Heart size={16} className={isFav ? 'fill-current' : ''} />
                      </button>

                      <button
                        type="button"
                        className="btn-mini-touch is-danger-hover"
                        onClick={() => onRemoveRecipe(recipe.id)}
                        aria-label={`Retirer ${recipe.title}`}
                        id={`btn-remove-recipe-${recipe.id}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div
                    className="day-card-body-click"
                    onClick={() => onViewRecipe(recipe)}
                    role="button"
                    tabIndex={0}
                  >
                    <img
                      src={recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'}
                      alt={recipe.title}
                      className="day-thumb-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
                      }}
                    />

                    <div className="day-body-text">
                      <h3 className="day-recipe-heading">{recipe.title}</h3>
                      <div className="recipe-meta-pills tabular-nums">
                        <span className="meta-pill">
                          <Clock size={12} /> {recipe.prepTime + recipe.cookTime} min
                        </span>
                        <span className="meta-pill">
                          <Flame size={12} className="text-accent" /> {recipe.calories} kcal
                        </span>
                        <span className="meta-pill">{portions} port.</span>
                      </div>
                      {recipe.planchaTips && (
                        <p className="day-tip-inline">🔥 {recipe.planchaTips}</p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {selectedRecipes.length < 5 && (
              <button
                type="button"
                className="pm-card add-meal-slot-card"
                onClick={onGoToStep1}
                id="btn-add-more-to-menu"
              >
                <Plus size={26} className="text-accent" />
                <span>Ajouter un repas</span>
              </button>
            )}
          </div>

          {/* Progressive Disclosure: Plancha 3 Golden Rules */}
          <div className="pm-card collapsible-card">
            <button
              type="button"
              className="collapsible-trigger"
              onClick={() => setShowPlanchaGuide((prev) => !prev)}
            >
              <div className="collapsible-title-left">
                <ChefHat size={18} className="text-accent" />
                <span>Les 3 règles d'or de la plancha</span>
              </div>
              {showPlanchaGuide ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showPlanchaGuide && (
              <div className="plancha-rules-compact animate-fade-in">
                <div className="rule-mini-card">
                  <div className="rule-mini-head">
                    <Thermometer size={15} className="text-accent" />
                    <strong>1. Chaleur vive</strong>
                  </div>
                  <p>Préchauffez 8 à 10 min (200–250 °C) jusqu'à ce qu'une goutte d'eau perle.</p>
                </div>
                <div className="rule-mini-card">
                  <div className="rule-mini-head">
                    <Flame size={15} className="text-accent" />
                    <strong>2. Huiler l'aliment</strong>
                  </div>
                  <p>Huilez viandes et légumes dans un bol avant cuisson pour moins de fumée.</p>
                </div>
                <div className="rule-mini-card">
                  <div className="rule-mini-head">
                    <ShieldCheck size={15} className="text-emerald" />
                    <strong>3. Déglaçage minute</strong>
                  </div>
                  <p>Un filet d'eau sur la plaque chaude + spatule inox : propre en 30 s.</p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
