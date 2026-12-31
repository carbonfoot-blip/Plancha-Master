import React, { useState } from 'react';
import {
  X,
  Flame,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Plus,
  Check,
  Edit2,
  Heart,
  CheckSquare,
  Square
} from 'lucide-react';
import { GROCERY_DEPARTMENTS } from '../data/recipes';

export default function RecipeDetailModal({
  recipe,
  portions,
  isSelected,
  isFavorite,
  onToggleFavorite,
  onToggleSelect,
  onEditRecipe,
  isAdmin,
  onClose
}) {
  const [completedSteps, setCompletedSteps] = useState({});
  const [checkedIngredients, setCheckedIngredients] = useState({});

  if (!recipe) return null;

  const toggleStep = (index) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const toggleIngredient = (index) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const portionRatio = portions / 4;
  const singleProt = recipe.macros?.proteins || 35;
  const singleCarb = recipe.macros?.carbs || 40;
  const singleFat = recipe.macros?.fats || 18;
  const singleCal = recipe.calories || 450;

  return (
    <div
      className="sheet-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      id="recipe-modal-backdrop"
    >
      <div
        className="sheet-panel sheet-panel-lg animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-drag-handle" />

        {/* Sticky Top Bar */}
        <div className="sheet-header">
          <div className="sheet-header-badges">
            <span className="sem-badge sem-badge-fire">{recipe.proteinType}</span>
            <span className="sem-badge sem-badge-slate">
              {recipe.cookingMode === 'plancha'
                ? '🔥 Plancha'
                : recipe.cookingMode === 'rapide'
                  ? '⚡ Rapide'
                  : '🍳 Mixte'}
            </span>
          </div>

          <div className="sheet-header-actions">
            {onToggleFavorite && (
              <button
                type="button"
                className={`btn-sheet-icon ${isFavorite ? 'is-fav-text' : ''}`}
                onClick={() => onToggleFavorite(recipe.id)}
                aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                id="btn-modal-toggle-fav"
              >
                <Heart size={19} className={isFavorite ? 'fill-current' : ''} />
              </button>
            )}

            {isAdmin && onEditRecipe && (
              <button
                type="button"
                className="btn-sheet-icon"
                onClick={() => {
                  onClose();
                  onEditRecipe(recipe);
                }}
                aria-label="Modifier la recette"
                id="btn-modal-edit-trigger"
              >
                <Edit2 size={18} />
              </button>
            )}

            <button
              type="button"
              className="btn-sheet-close"
              onClick={onClose}
              aria-label="Fermer"
              id="btn-close-modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Kitchen Reading Body */}
        <div className="sheet-scroll-body">
          {/* Hero Image + Title */}
          <div className="recipe-detail-hero">
            <div className="recipe-detail-img-wrap">
              <img
                src={
                  recipe.image ||
                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
                }
                alt={recipe.title}
                className="recipe-detail-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
                }}
              />
            </div>

            <div className="recipe-detail-summary">
              <h2 className="recipe-detail-title">{recipe.title}</h2>
              {recipe.subtitle && <p className="recipe-detail-sub">{recipe.subtitle}</p>}

              <div className="detail-stats-row tabular-nums">
                <span className="detail-stat-pill">
                  <Clock size={14} className="text-accent" /> Prépa {recipe.prepTime}m • Cuisson {recipe.cookTime}m
                </span>
                <span className="detail-stat-pill">
                  <Flame size={14} className="text-accent" /> {singleCal} kcal/port.
                </span>
              </div>

              <div className="detail-macros-row tabular-nums">
                <span className="macro-badge">
                  <strong>{singleProt}g</strong> Prot.
                </span>
                <span className="macro-badge">
                  <strong>{singleCarb}g</strong> Gluc.
                </span>
                <span className="macro-badge">
                  <strong>{singleFat}g</strong> Lip.
                </span>
              </div>

              {recipe.allergens && recipe.allergens.length > 0 && (
                <div className="detail-allergens-row">
                  <AlertTriangle size={14} className="text-amber" />
                  <span>{recipe.allergens.join(' • ')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Plancha Chef Tip */}
          {recipe.planchaTips && (
            <div className="detail-chef-tip">
              <ChefHat size={18} className="text-accent" />
              <div>
                <strong>Conseil Plancha</strong>
                <p>{recipe.planchaTips}</p>
              </div>
            </div>
          )}

          {/* Kitchen Mode: Checkable Ingredients + Checkable Steps */}
          <div className="detail-columns-grid">
            <section className="detail-section-block">
              <div className="detail-section-head">
                <h3>Ingrédients</h3>
                <span className="sem-badge sem-badge-slate tabular-nums">{portions} portions</span>
              </div>

              <ul className="kitchen-check-list">
                {recipe.ingredients.map((ing, idx) => {
                  const rawQty = ing.quantity * portionRatio;
                  const scaledQty = +rawQty.toFixed(rawQty % 1 === 0 ? 0 : 1);
                  const dept = GROCERY_DEPARTMENTS[ing.department] || GROCERY_DEPARTMENTS.non_perissable;
                  const isChecked = !!checkedIngredients[idx];

                  return (
                    <li
                      key={idx}
                      className={`kitchen-ing-row ${isChecked ? 'is-checked' : ''}`}
                      onClick={() => toggleIngredient(idx)}
                      role="button"
                      tabIndex={0}
                    >
                      {isChecked ? (
                        <CheckSquare size={18} className="text-emerald" />
                      ) : (
                        <Square size={18} className="text-muted" />
                      )}
                      <span className="kitchen-ing-name">{ing.name}</span>
                      <span className="kitchen-ing-qty tabular-nums">
                        {scaledQty} {ing.unit}
                      </span>
                      <span
                        className="kitchen-dept-dot"
                        title={dept.name}
                        style={{ backgroundColor: dept.color }}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="detail-section-block">
              <div className="detail-section-head">
                <h3>Préparation</h3>
                <span className="sem-badge sem-badge-slate tabular-nums">{recipe.steps.length} étapes</span>
              </div>

              <ol className="kitchen-steps-list">
                {recipe.steps.map((step, idx) => {
                  const isDone = !!completedSteps[idx];
                  return (
                    <li
                      key={idx}
                      className={`kitchen-step-row ${isDone ? 'is-done' : ''}`}
                      onClick={() => toggleStep(idx)}
                      role="button"
                      tabIndex={0}
                    >
                      <span className={`kitchen-step-num tabular-nums ${isDone ? 'is-done' : ''}`}>
                        {isDone ? <Check size={14} /> : idx + 1}
                      </span>
                      <p className="kitchen-step-text">{step}</p>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>
        </div>

        {/* Sticky Bottom Action Footer */}
        <div className="sheet-sticky-footer">
          <button
            type="button"
            id="btn-modal-toggle-select"
            className={`btn-full ${isSelected ? 'btn-emerald-solid' : 'btn-accent-primary'}`}
            onClick={() => onToggleSelect(recipe)}
          >
            {isSelected ? (
              <>
                <CheckCircle2 size={18} />
                <span>Au menu de la semaine (Retirer)</span>
              </>
            ) : (
              <>
                <Plus size={18} />
                <span>Ajouter au menu de la semaine</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
