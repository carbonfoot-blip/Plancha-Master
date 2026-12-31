import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Copy,
  Printer,
  Trash2,
  Check,
  Sparkles,
  ShoppingCart,
  RotateCcw,
  Share2,
  Home,
  ChevronDown,
  ChevronUp,
  Undo2,
  Store,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GROCERY_DEPARTMENTS } from '../data/recipes';
import { formatGroceryListForClipboard } from '../utils/storeLinks';
import Step4OnlineStores from './Step4OnlineStores';

export default function Step3GroceryList({
  groceryDepartments,
  groceryStats,
  onToggleItemCheck,
  onToggleAllDept,
  onResetAllChecks,
  onAddCustomItem,
  onRemoveCustomItem,
  onToggleExcludeItem,
  onShareMenu,
  portions,
  selectedRecipes,
  subTab = 'list',
  onChangeSubTab
}) {
  const [copied, setCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExcludedSection, setShowExcludedSection] = useState(false);

  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemUnit, setNewItemUnit] = useState('unité');
  const [newItemDept, setNewItemDept] = useState('fruits_legumes');

  const excludedItems = groceryDepartments?._excludedItems || [];

  const handleCopyList = () => {
    const formatted = formatGroceryListForClipboard(groceryDepartments, portions, selectedRecipes);
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (onShareMenu) {
      const res = await onShareMenu();
      if (res && res.method === 'clipboard') {
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 3000);
      }
    }
  };

  const handleAddItemSubmit = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    onAddCustomItem({
      id: `user-${Date.now()}`,
      name: newItemName.trim(),
      quantity: parseFloat(newItemQty) || 1,
      unit: newItemUnit,
      department: newItemDept
    });

    setNewItemName('');
    setNewItemQty('1');
    setNewItemUnit('unité');
    setShowAddModal(false);
  };

  const handleTriggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="screen-container animate-fade-in" id="step-3-grocery-screen">
      {/* Segmented Switcher: Mode Magasin vs Commande en Ligne */}
      <div className="grocery-segmented-switch" role="tablist" aria-label="Mode épicerie">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'list'}
          className={`segmented-tab-btn ${subTab === 'list' ? 'is-active' : ''}`}
          onClick={() => onChangeSubTab && onChangeSubTab('list')}
          id="tab-grocery-store-mode"
        >
          <ShoppingCart size={16} />
          <span>En magasin</span>
          <span className="segmented-count tabular-nums">
            {groceryStats.totalItems - groceryStats.checkedItems}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'online'}
          className={`segmented-tab-btn ${subTab === 'online' ? 'is-active' : ''}`}
          onClick={() => onChangeSubTab && onChangeSubTab('online')}
          id="tab-grocery-online-mode"
        >
          <Store size={16} />
          <span>Commander en ligne</span>
        </button>
      </div>

      {subTab === 'online' ? (
        <Step4OnlineStores
          groceryDepartments={groceryDepartments}
          portions={portions}
          selectedRecipes={selectedRecipes}
        />
      ) : (
        <>
          {/* Store Mode Progress & Quick Toolbar */}
          <section className="pm-card grocery-progress-card">
            <div className="grocery-progress-top">
              <div className="grocery-progress-numbers">
                <span className="grocery-big-count tabular-nums" id="stats-checked-items-count">
                  {groceryStats.checkedItems} / {groceryStats.totalItems}
                </span>
                <span className="grocery-progress-pct tabular-nums">
                  {groceryStats.progressPercent}% complété
                </span>
              </div>

              <div className="grocery-progress-right">
                {groceryStats.checkedItems > 0 && (
                  <button
                    type="button"
                    className="btn-text-muted"
                    onClick={onResetAllChecks}
                    title="Tout décocher"
                  >
                    <RotateCcw size={14} />
                    <span>Réinit.</span>
                  </button>
                )}

                {groceryStats.progressPercent === 100 && groceryStats.totalItems > 0 && (
                  <button
                    type="button"
                    className="btn-pill-emerald"
                    onClick={handleTriggerConfetti}
                  >
                    <Sparkles size={14} />
                    <span>Terminé !</span>
                  </button>
                )}
              </div>
            </div>

            <div className="slim-progress-track">
              <div
                className={`slim-progress-fill ${groceryStats.progressPercent === 100 ? 'is-complete' : ''}`}
                style={{ width: `${groceryStats.progressPercent}%` }}
              />
            </div>

            {/* Compact Action Pills */}
            <div className="grocery-toolbar-compact">
              <button
                type="button"
                className="btn-pill-accent"
                onClick={() => setShowAddModal(true)}
                id="btn-open-add-custom-item"
              >
                <Plus size={15} />
                <span>Article</span>
              </button>

              <button
                type="button"
                className={`btn-secondary-dark btn-compact ${shareCopied ? 'is-success-outline' : ''}`}
                onClick={handleShare}
                id="btn-share-grocery-list"
              >
                {shareCopied ? <Check size={15} /> : <Share2 size={15} />}
                <span>{shareCopied ? 'Copié' : 'Partager'}</span>
              </button>

              <button
                type="button"
                className={`btn-secondary-dark btn-compact ${copied ? 'is-success-outline' : ''}`}
                onClick={handleCopyList}
                id="btn-copy-grocery-list"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>

              <button
                type="button"
                className="btn-icon-surface"
                onClick={handlePrint}
                id="btn-print-grocery-list"
                title="Imprimer"
                aria-label="Imprimer la liste"
              >
                <Printer size={16} />
              </button>
            </div>
          </section>

          {/* Department Cards */}
          {groceryStats.totalItems === 0 ? (
            <div className="pm-card empty-state-card">
              <ShoppingCart size={36} className="text-muted" />
              <h3 className="empty-state-heading">Aucun article dans votre liste</h3>
              <p className="empty-state-sub">
                Ajoutez des recettes à votre menu ou créez un article personnalisé.
              </p>
              <button
                type="button"
                className="btn-accent-primary"
                onClick={() => setShowAddModal(true)}
              >
                <Plus size={16} />
                <span>Ajouter un article</span>
              </button>
            </div>
          ) : (
            <div className="grocery-departments-grid">
              {Object.keys(GROCERY_DEPARTMENTS).map((deptKey) => {
                const dept = groceryDepartments[deptKey];
                if (!dept || dept.items.length === 0) return null;

                const checkedInDept = dept.items.filter((i) => i.isChecked).length;
                const allDeptChecked = checkedInDept === dept.items.length;

                return (
                  <section
                    key={dept.id}
                    className={`pm-card dept-card-dark ${allDeptChecked ? 'is-dept-done' : ''}`}
                    id={`dept-section-${dept.id}`}
                  >
                    <div className="dept-card-header">
                      <div className="dept-title-group">
                        <span className="dept-emoji">{dept.icon}</span>
                        <h3 className="dept-heading">{dept.name}</h3>
                        <span className="dept-count-pill tabular-nums">
                          {checkedInDept}/{dept.items.length}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="btn-check-all-dept"
                        onClick={() => onToggleAllDept(dept.id, !allDeptChecked)}
                      >
                        {allDeptChecked ? 'Décocher' : 'Tout cocher'}
                      </button>
                    </div>

                    <ul className="grocery-rows-list">
                      {dept.items.map((item) => (
                        <li
                          key={item.key}
                          id={`grocery-item-${item.key}`}
                          className={`grocery-touch-row ${item.isChecked ? 'is-checked' : ''}`}
                          onClick={() => onToggleItemCheck(item.key)}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="grocery-check-box">
                            {item.isChecked ? (
                              <CheckSquare size={22} className="text-emerald" />
                            ) : (
                              <Square size={22} className="text-muted" />
                            )}
                          </div>

                          <div className="grocery-row-text">
                            <span className="grocery-item-name">{item.name}</span>
                            {item.storeBadge ? (
                              <span className="grocery-item-sub text-violet">
                                🏷️ {item.storeBadge}
                              </span>
                            ) : item.recipeSources ? (
                              <span className="grocery-item-sub">
                                {item.recipeSources.join(' • ')}
                              </span>
                            ) : null}
                          </div>

                          <span className="grocery-qty-badge tabular-nums">
                            {item.displayQuantity} {item.displayUnit}
                          </span>

                          {!item.isCustom ? (
                            <button
                              type="button"
                              className="btn-exclude-pill"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onToggleExcludeItem) onToggleExcludeItem(item.key);
                              }}
                              title="J'ai déjà cet ingrédient à la maison"
                              aria-label={`J'ai déjà ${item.name}`}
                            >
                              <Home size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn-exclude-pill is-danger-hover"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveCustomItem(item.id);
                              }}
                              title="Supprimer cet article"
                              aria-label={`Supprimer ${item.name}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}

          {/* Collapsible Excluded Items (Already at Home) */}
          {excludedItems.length > 0 && (
            <section className="pm-card collapsible-card">
              <button
                type="button"
                className="collapsible-trigger"
                onClick={() => setShowExcludedSection((prev) => !prev)}
              >
                <div className="collapsible-title-left">
                  <Home size={17} className="text-muted" />
                  <span>En réserve à la maison ({excludedItems.length})</span>
                </div>
                {showExcludedSection ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>

              {showExcludedSection && (
                <ul className="excluded-compact-list animate-fade-in">
                  {excludedItems.map((item) => (
                    <li key={item.key} className="excluded-compact-row">
                      <div className="excluded-compact-info">
                        <span>{item.name}</span>
                        <span className="text-muted tabular-nums">
                          {item.displayQuantity} {item.displayUnit}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn-mini-reinclude"
                        onClick={() => onToggleExcludeItem && onToggleExcludeItem(item.key)}
                      >
                        <Undo2 size={14} />
                        <span>Remettre</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}

      {/* Modal / Bottom Sheet: Add Custom Grocery Item */}
      {showAddModal && (
        <div className="sheet-backdrop" onClick={() => setShowAddModal(false)} role="dialog" aria-modal="true">
          <div className="sheet-panel sheet-panel-sm animate-pop-in" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-drag-handle" />
            <div className="sheet-header">
              <h3 className="sheet-title">Ajouter un article</h3>
              <button
                type="button"
                className="btn-sheet-close"
                onClick={() => setShowAddModal(false)}
                aria-label="Fermer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddItemSubmit} className="dark-form-stack">
              <div className="form-group">
                <label htmlFor="custom-item-name">Nom de l'article</label>
                <input
                  id="custom-item-name"
                  type="text"
                  placeholder="Ex: Lait 2%, Pommes, Café..."
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  autoFocus
                  required
                  className="form-control"
                />
              </div>

              <div className="form-row-2cols">
                <div className="form-group">
                  <label htmlFor="custom-item-qty">Quantité</label>
                  <input
                    id="custom-item-qty"
                    type="number"
                    step="any"
                    min="0.1"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    required
                    className="form-control tabular-nums"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="custom-item-unit">Unité</label>
                  <select
                    id="custom-item-unit"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="form-control"
                  >
                    <option value="unité">unité</option>
                    <option value="paquet">paquet</option>
                    <option value="boîte">boîte</option>
                    <option value="sac">sac</option>
                    <option value="g">g</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="L">L</option>
                    <option value="lb">lb</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="custom-item-dept">Rayon</label>
                <select
                  id="custom-item-dept"
                  value={newItemDept}
                  onChange={(e) => setNewItemDept(e.target.value)}
                  className="form-control"
                >
                  <option value="fruits_legumes">🥦 Fruits & Légumes</option>
                  <option value="viandes">🥩 Viandes & Poissons</option>
                  <option value="produits_laitiers">🧀 Produits Laitiers & Frais</option>
                  <option value="non_perissable">🥫 Garde-manger</option>
                  <option value="surgeles">🧊 Surgelés</option>
                </select>
              </div>

              <div className="sheet-footer-actions">
                <button
                  type="button"
                  className="btn-secondary-dark"
                  onClick={() => setShowAddModal(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-accent-primary"
                  id="btn-submit-custom-item"
                >
                  <Plus size={16} />
                  <span>Ajouter</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
