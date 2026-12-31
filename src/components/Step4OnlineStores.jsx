import React, { useState, useMemo } from 'react';
import {
  ExternalLink,
  Search,
  Copy,
  Check,
  Store,
  AlertTriangle,
  TrendingDown,
  Zap,
  FastForward,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import {
  GROCERY_CHAINS,
  cleanSearchQuery,
  formatGroceryListForClipboard,
  formatGroceryItemsForBulkSearch,
  copyTextToClipboard
} from '../utils/storeLinks';

export default function Step4OnlineStores({
  groceryDepartments,
  portions,
  selectedRecipes
}) {
  const [selectedChainId, setSelectedChainId] = useState('maxi');
  const [copied, setCopied] = useState(false);
  const [copiedBulk, setCopiedBulk] = useState(false);
  const [copiedMissing, setCopiedMissing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [cartStatus, setCartStatus] = useState({});
  const [autoPilotIndex, setAutoPilotIndex] = useState(0);
  const [showTips, setShowTips] = useState(false);

  const activeChain = GROCERY_CHAINS.find((c) => c.id === selectedChainId) || GROCERY_CHAINS[0];

  const allItems = useMemo(() => {
    const items = [];
    Object.entries(groceryDepartments).forEach(([deptKey, dept]) => {
      if (deptKey === '_excludedItems' || !dept.items) return;
      dept.items.forEach((item) => {
        items.push({
          ...item,
          deptName: dept.name,
          deptIcon: dept.icon,
          cleanQuery: cleanSearchQuery(item.name)
        });
      });
    });
    return items;
  }, [groceryDepartments]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((i) => i.name.toLowerCase().includes(q));
  }, [allItems, searchTerm]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  };

  const handleCopyFormattedList = async () => {
    const formatted = formatGroceryListForClipboard(groceryDepartments, portions, selectedRecipes);
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopied(true);
      triggerToast(`Panier complet (${allItems.length} articles) copié !`);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleCopyBulkKeywords = async () => {
    const bulk = formatGroceryItemsForBulkSearch(allItems);
    const ok = await copyTextToClipboard(bulk);
    if (ok) {
      setCopiedBulk(true);
      triggerToast(`Mots-clés (${allItems.length} articles) copiés !`);
      setTimeout(() => setCopiedBulk(false), 2500);
    }
  };

  const setItemStatus = (itemKey, status) => {
    setCartStatus((prev) => {
      if (prev[itemKey] === status) {
        const next = { ...prev };
        delete next[itemKey];
        return next;
      }
      return { ...prev, [itemKey]: status };
    });
  };

  const handleResetCartStatus = () => {
    setCartStatus({});
    setAutoPilotIndex(0);
    triggerToast('Suivi de panier réinitialisé.');
  };

  const addedItemsCount = Object.values(cartStatus).filter((s) => s === 'added').length;
  const missingItems = allItems.filter((item) => cartStatus[item.key] === 'missing');
  const currentAutoPilotItem = allItems[autoPilotIndex] || allItems[0];
  const autoPilotProgress = allItems.length > 0 ? Math.round((addedItemsCount / allItems.length) * 100) : 0;

  const handleCopyMissingItems = async () => {
    if (missingItems.length === 0) return;
    const text =
      `⚠️ ARTICLES NON DISPONIBLES (${activeChain.name})\n` +
      missingItems.map((i) => `• ${i.name} (${i.displayQuantity} ${i.displayUnit})`).join('\n');
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedMissing(true);
      triggerToast('Articles manquants copiés !');
      setTimeout(() => setCopiedMissing(false), 2500);
    }
  };

  const handleAutoPilotSearchNext = () => {
    if (!currentAutoPilotItem) return;
    window.open(activeChain.searchUrl(currentAutoPilotItem.cleanQuery), '_blank', 'noopener,noreferrer');
    setItemStatus(currentAutoPilotItem.key, 'added');

    const nextIdx = allItems.findIndex((item, idx) => idx > autoPilotIndex && !cartStatus[item.key]);
    if (nextIdx !== -1) {
      setAutoPilotIndex(nextIdx);
    } else if (autoPilotIndex < allItems.length - 1) {
      setAutoPilotIndex(autoPilotIndex + 1);
    }
  };

  const handleOpenBatch5 = () => {
    const batch = allItems.filter((item) => cartStatus[item.key] !== 'added').slice(0, 5);
    if (batch.length === 0) {
      triggerToast('Tous les articles sont déjà ajoutés !');
      return;
    }
    batch.forEach((item) => {
      window.open(activeChain.searchUrl(item.cleanQuery), '_blank', 'noopener,noreferrer');
      setItemStatus(item.key, 'added');
    });
    triggerToast(`${batch.length} onglets ouverts chez ${activeChain.name}`);
  };

  return (
    <div className="online-stores-stack animate-fade-in" id="step-4-stores-screen">
      {toastMessage && (
        <div className="dark-floating-toast animate-fade-in">
          <Check size={16} className="text-emerald" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Horizontal Grocery Chains Selector */}
      <div className="horizontal-pills-scroll" role="tablist" aria-label="Bannières d'épicerie">
        {GROCERY_CHAINS.map((chain) => {
          const isCurrent = chain.id === selectedChainId;
          return (
            <button
              key={chain.id}
              type="button"
              id={`tab-chain-${chain.id}`}
              className={`chain-pill-dark ${isCurrent ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedChainId(chain.id);
                setAutoPilotIndex(0);
              }}
              role="tab"
              aria-selected={isCurrent}
            >
              <Store size={15} />
              <span>{chain.logoText}</span>
            </button>
          );
        })}
      </div>

      {/* Auto-Pilot Card */}
      {allItems.length > 0 && (
        <section className="pm-card autopilot-dark-card">
          <div className="autopilot-dark-top">
            <span className="sem-badge sem-badge-fire">
              <Zap size={12} /> Auto-Pilote • {activeChain.name}
            </span>
            <span className="autopilot-step-meta tabular-nums">
              {autoPilotIndex + 1} / {allItems.length}
            </span>
          </div>

          <div className="autopilot-current-item">
            <span className="autopilot-emoji">{currentAutoPilotItem?.deptIcon}</span>
            <div className="autopilot-item-info">
              <h3 className="autopilot-item-title">{currentAutoPilotItem?.name}</h3>
              <span className="autopilot-item-sub tabular-nums">
                {currentAutoPilotItem?.displayQuantity} {currentAutoPilotItem?.displayUnit}
              </span>
            </div>
          </div>

          <div className="autopilot-primary-controls">
            <button
              type="button"
              className="btn-accent-primary btn-full"
              onClick={handleAutoPilotSearchNext}
            >
              <span>Chercher chez {activeChain.name}</span>
              <ExternalLink size={16} />
            </button>

            <div className="autopilot-nav-pair">
              <button
                type="button"
                className="btn-secondary-dark"
                onClick={() => setAutoPilotIndex(Math.max(0, autoPilotIndex - 1))}
                disabled={autoPilotIndex === 0}
              >
                <ChevronLeft size={16} />
                <span>Préc.</span>
              </button>
              <button
                type="button"
                className="btn-secondary-dark"
                onClick={() => setAutoPilotIndex(Math.min(allItems.length - 1, autoPilotIndex + 1))}
                disabled={autoPilotIndex >= allItems.length - 1}
              >
                <span>Suiv.</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="autopilot-secondary-row">
            <button type="button" className="filter-chip" onClick={handleOpenBatch5}>
              <FastForward size={14} />
              <span>Rafale (5)</span>
            </button>
            <button type="button" className="filter-chip" onClick={handleCopyBulkKeywords}>
              {copiedBulk ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
              <span>{copiedBulk ? 'Copié' : 'Mots-clés'}</span>
            </button>
            <button type="button" className="filter-chip" onClick={handleCopyFormattedList}>
              {copied ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
              <span>{copied ? 'Copié' : 'Liste'}</span>
            </button>
            <a
              href={activeChain.homeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="filter-chip"
            >
              <span>Panier {activeChain.name}</span>
              <ExternalLink size={13} />
            </a>
            {addedItemsCount > 0 && (
              <button type="button" className="filter-chip" onClick={handleResetCartStatus}>
                <RotateCcw size={13} />
                <span>Réinit.</span>
              </button>
            )}
          </div>

          <div className="slim-progress-track">
            <div
              className={`slim-progress-fill ${autoPilotProgress === 100 ? 'is-complete' : ''}`}
              style={{ width: `${autoPilotProgress}%` }}
            />
          </div>
        </section>
      )}

      {/* Searchable 1-Click Items List */}
      <section className="pm-card">
        <div className="online-list-header">
          <h3 className="card-heading-sm tabular-nums">Articles ({filteredItems.length})</h3>
          <div className="search-input-wrap search-inline-sm">
            <Search size={15} className="search-input-icon" />
            <input
              type="text"
              placeholder="Filtrer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="dark-search-input dark-search-sm"
            />
          </div>
        </div>

        <div className="online-items-list">
          {filteredItems.map((item) => {
            const searchUrl = activeChain.searchUrl(item.cleanQuery);
            const status = cartStatus[item.key];

            return (
              <div
                key={item.key}
                className={`online-item-row ${status === 'added' ? 'is-added' : ''} ${status === 'missing' ? 'is-missing' : ''}`}
              >
                <div className="online-item-left">
                  <span className="dept-emoji">{item.deptIcon}</span>
                  <div className="online-item-meta">
                    <span className="grocery-item-name">{item.name}</span>
                    <span className="grocery-item-sub tabular-nums">
                      {item.displayQuantity} {item.displayUnit}
                    </span>
                  </div>
                </div>

                <div className="online-item-actions">
                  <a
                    href={searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-online-search"
                    onClick={() => {
                      if (!cartStatus[item.key]) setItemStatus(item.key, 'added');
                    }}
                  >
                    <ExternalLink size={15} />
                    <span className="hide-xs">Chercher</span>
                  </a>

                  <button
                    type="button"
                    className={`btn-status-square ${status === 'added' ? 'is-active-emerald' : ''}`}
                    onClick={() => setItemStatus(item.key, 'added')}
                    aria-label="Ajouté au panier"
                    title="Ajouté"
                  >
                    <Check size={16} />
                  </button>

                  <button
                    type="button"
                    className={`btn-status-square ${status === 'missing' ? 'is-active-rose' : ''}`}
                    onClick={() => setItemStatus(item.key, 'missing')}
                    aria-label="Non disponible"
                    title="Non disponible"
                  >
                    <AlertTriangle size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Missing Items Card */}
      {missingItems.length > 0 && (
        <section className="pm-card missing-dark-card">
          <div className="online-list-header">
            <h3 className="card-heading-sm text-rose">
              Non disponibles ({missingItems.length})
            </h3>
            <button type="button" className="btn-secondary-dark btn-compact" onClick={handleCopyMissingItems}>
              {copiedMissing ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedMissing ? 'Copié' : 'Copier'}</span>
            </button>
          </div>
          <ul className="excluded-compact-list">
            {missingItems.map((item) => (
              <li key={item.key} className="excluded-compact-row">
                <div className="excluded-compact-info">
                  <span>{item.deptIcon} {item.name}</span>
                  <span className="text-muted tabular-nums">
                    {item.displayQuantity} {item.displayUnit}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-mini-reinclude"
                  onClick={() => setItemStatus(item.key, 'added')}
                >
                  <Check size={14} />
                  <span>Trouvé</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Collapsible Quebec Online Grocery Tips */}
      <div className="pm-card collapsible-card">
        <button
          type="button"
          className="collapsible-trigger"
          onClick={() => setShowTips((prev) => !prev)}
        >
          <div className="collapsible-title-left">
            <TrendingDown size={17} className="text-emerald" />
            <span>Astuces commande en ligne (Québec)</span>
          </div>
          {showTips ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showTips && (
          <div className="plancha-rules-compact animate-fade-in">
            <div className="rule-mini-card">
              <strong>Égalisation des prix (Maxi)</strong>
              <p>Vérifiez les spéciaux Super C / IGA sur Circulaires.com pour l'égalisation à la caisse.</p>
            </div>
            <div className="rule-mini-card">
              <strong>Formats Club (Super C)</strong>
              <p>Les formats familiaux de viandes sont idéaux pour la plancha et la congélation.</p>
            </div>
            <div className="rule-mini-card">
              <strong>Cueillette sans frais</strong>
              <p>Gratuite dès 35 $ à 50 $ chez Maxi PC Express, Walmart et Metro.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
