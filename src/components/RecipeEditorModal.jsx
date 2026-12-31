import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Save,
  ChefHat,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Camera,
  ClipboardPaste,
  Upload,
  Check,
  KeyRound,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { PROTEIN_TYPES, GROCERY_DEPARTMENTS, ALLERGENS_LIST } from '../data/recipes';
import {
  compressImageFile,
  parseRecipeFromText,
  extractRecipeFromPhotos,
  getStoredGeminiApiKey,
  saveGeminiApiKey
} from '../utils/recipeImporter';

const QUICK_IMAGE_PRESETS = [
  { label: '🔥 Brochettes & Grillades', url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80' },
  { label: '🍔 Burgers & Plancha', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
  { label: '🐟 Saumon & Poissons', url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80' },
  { label: '🥩 Viandes & Steaks', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80' },
  { label: '🍤 Crevettes & Wok', url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80' },
  { label: '🥗 Végé & Tofu', url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80' },
  { label: '🍝 Pâtes & One-Pot', url: 'https://images.unsplash.com/photo-1621996346565-e3d5d628105d?auto=format&fit=crop&w=800&q=80' }
];

const DEFAULT_INGREDIENTS = [
  { id: 'ing-default-1', name: 'Poitrine de poulet', quantity: 600, unit: 'g', department: 'viandes' },
  { id: 'ing-default-2', name: 'Poivron rouge', quantity: 2, unit: 'unité', department: 'fruits_legumes' },
  { id: 'ing-default-3', name: "Huile d'olive", quantity: 30, unit: 'ml', department: 'non_perissable' }
];

export default function RecipeEditorModal({
  recipeToEdit,
  onSaveRecipe,
  onDeleteRecipe,
  onClose
}) {
  const isEditing = !!(recipeToEdit && recipeToEdit.id);

  // États du panneau d'import rapide (Photos / Copier-Coller)
  const [showImporter, setShowImporter] = useState(!isEditing);
  const [importMode, setImportMode] = useState('photos'); // 'photos' | 'paste'
  const [pagePhotos, setPagePhotos] = useState([]); // [{ file, previewUrl }]
  const [pastedText, setPastedText] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState(() => getStoredGeminiApiKey());
  const [showKeyInput, setShowKeyInput] = useState(() => !getStoredGeminiApiKey());
  const [isExtracting, setIsExtracting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  // États du formulaire
  const [title, setTitle] = useState(recipeToEdit?.title || '');
  const [subtitle, setSubtitle] = useState(recipeToEdit?.subtitle || '');
  const [description, setDescription] = useState(recipeToEdit?.description || '');
  const [proteinType, setProteinType] = useState(recipeToEdit?.proteinType || PROTEIN_TYPES[0]);
  const [cookingMode, setCookingMode] = useState(recipeToEdit?.cookingMode || 'plancha');
  const [prepTime, setPrepTime] = useState(recipeToEdit?.prepTime || 15);
  const [cookTime, setCookTime] = useState(recipeToEdit?.cookTime || 12);
  const [calories, setCalories] = useState(recipeToEdit?.calories || 450);
  const [proteins, setProteins] = useState(recipeToEdit?.macros?.proteins || 35);
  const [carbs, setCarbs] = useState(recipeToEdit?.macros?.carbs || 40);
  const [fats, setFats] = useState(recipeToEdit?.macros?.fats || 18);
  const [isCompleteMeal, setIsCompleteMeal] = useState(recipeToEdit?.isCompleteMeal ?? false);
  const [isNewWeekly, setIsNewWeekly] = useState(() => {
    if (recipeToEdit?.isNewWeekly !== undefined) return Boolean(recipeToEdit.isNewWeekly);
    return Array.isArray(recipeToEdit?.tags) && recipeToEdit.tags.includes('Nouveauté Semaine');
  });
  const [sideCarbs, setSideCarbs] = useState(recipeToEdit?.sideDishSuggestion?.carbs || '');
  const [sideVeggies, setSideVeggies] = useState(recipeToEdit?.sideDishSuggestion?.veggies || '');
  const [sideTip, setSideTip] = useState(recipeToEdit?.sideDishSuggestion?.planchaTip || '');
  const [image, setImage] = useState(recipeToEdit?.image || QUICK_IMAGE_PRESETS[0].url);
  const [planchaTips, setPlanchaTips] = useState(recipeToEdit?.planchaTips || '');
  const [allergens, setAllergens] = useState(recipeToEdit?.allergens || []);

  const [ingredients, setIngredients] = useState(
    recipeToEdit?.ingredients && recipeToEdit.ingredients.length > 0
      ? recipeToEdit.ingredients
      : DEFAULT_INGREDIENTS
  );

  const [steps, setSteps] = useState(
    recipeToEdit?.steps && recipeToEdit.steps.length > 0
      ? recipeToEdit.steps
      : [
          'Préparer et découper les ingrédients en morceaux réguliers.',
          'Préchauffer la plancha à 220°C (feu moyen-fort).',
          'Cuire 10 à 12 minutes en retournant régulièrement pour bien dorer.'
        ]
  );

  // Applique une recette importée (depuis photos ou texte) au formulaire
  const applyImportedRecipe = (data) => {
    if (!data) return;
    if (data.title) setTitle(data.title);
    if (data.subtitle) setSubtitle(data.subtitle);
    if (data.description) setDescription(data.description);
    if (data.proteinType) setProteinType(data.proteinType);
    if (data.cookingMode) setCookingMode(data.cookingMode);
    if (data.prepTime) setPrepTime(data.prepTime);
    if (data.cookTime) setCookTime(data.cookTime);
    if (data.calories) setCalories(data.calories);
    if (data.macros) {
      setProteins(data.macros.proteins ?? 35);
      setCarbs(data.macros.carbs ?? 40);
      setFats(data.macros.fats ?? 18);
    }
    if (data.planchaTips) setPlanchaTips(data.planchaTips);
    if (Array.isArray(data.allergens)) setAllergens(data.allergens);
    if (Array.isArray(data.ingredients) && data.ingredients.length > 0) {
      setIngredients(data.ingredients);
    }
    if (Array.isArray(data.steps) && data.steps.length > 0) {
      setSteps(data.steps);
    }
  };

  // Upload & compression de la photo du plat
  const handleDishPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const compressed = await compressImageFile(file, 800, 0.78);
      setImage(compressed.dataUrl);
      setImportSuccess('Photo du plat importée et optimisée pour la BD !');
    } catch (err) {
      setImportError(err.message || 'Erreur lors du chargement de la photo.');
    }
    e.target.value = '';
  };

  // Ajout de 1 à 3 photos de pages du livre (ingrédients & étapes)
  const handlePagePhotosAdd = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setImportError('');
    const next = files.slice(0, 3 - pagePhotos.length).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file)
    }));
    setPagePhotos((prev) => [...prev, ...next].slice(0, 3));
    e.target.value = '';
  };

  const handleRemovePagePhoto = (idx) => {
    setPagePhotos((prev) => {
      const item = prev[idx];
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  // Extraction IA depuis les photos
  const handleAnalyzePhotos = async () => {
    setImportError('');
    setImportSuccess('');

    if (geminiApiKey.trim()) {
      saveGeminiApiKey(geminiApiKey.trim());
      setShowKeyInput(false);
    }

    setIsExtracting(true);
    try {
      const extracted = await extractRecipeFromPhotos(
        pagePhotos.map((p) => p.file),
        geminiApiKey
      );
      applyImportedRecipe(extracted);
      setImportSuccess(
        `Recette extraite : « ${extracted.title} » (${extracted.ingredients?.length || 0} ingrédients, ${extracted.steps?.length || 0} étapes). Vérifiez ci-dessous puis enregistrez !`
      );
    } catch (err) {
      setImportError(err.message || "Erreur lors de l'analyse des photos.");
    } finally {
      setIsExtracting(false);
    }
  };

  // Analyse locale Copier-Coller (sans clé API)
  const handleParsePastedText = () => {
    setImportError('');
    setImportSuccess('');
    if (!pastedText.trim()) {
      setImportError('Collez d\'abord le texte de la recette (titre, ingrédients, étapes).');
      return;
    }
    const parsed = parseRecipeFromText(pastedText);
    if (!parsed) {
      setImportError('Impossible de lire le texte collé.');
      return;
    }
    applyImportedRecipe(parsed);
    setImportSuccess(
      `Texte analysé : « ${parsed.title} » (${parsed.ingredients?.length || 0} ingrédients, ${parsed.steps?.length || 0} étapes). Vérifiez ci-dessous puis enregistrez !`
    );
  };

  const toggleAllergen = (alg) => {
    setAllergens((prev) =>
      prev.includes(alg) ? prev.filter((a) => a !== alg) : [...prev, alg]
    );
  };

  const handleAddIngredient = () => {
    setIngredients((prev) => [
      ...prev,
      {
        id: `ing-${Date.now()}-${prev.length + 1}`,
        name: '',
        quantity: 1,
        unit: 'unité',
        department: 'fruits_legumes'
      }
    ]);
  };

  const handleUpdateIngredient = (index, field, value) => {
    setIngredients((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleRemoveIngredient = (index) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddStep = () => {
    setSteps((prev) => [...prev, '']);
  };

  const handleUpdateStep = (index, value) => {
    setSteps((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleRemoveStep = (index) => {
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveStep = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    setSteps((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Veuillez renseigner un titre de recette.');
      return;
    }

    const cleanedIngredients = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        ...i,
        quantity: parseFloat(i.quantity) || 1
      }));

    const cleanedSteps = steps.filter((s) => s.trim());

    const totalTime = (parseInt(prepTime, 10) || 0) + (parseInt(cookTime, 10) || 0);
    const timeCategory = totalTime <= 20 ? 'Rapide' : totalTime <= 35 ? 'Moyen' : 'Long';

    const recipeData = {
      id: isEditing ? recipeToEdit.id : `rec-custom-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Recette maison savoureuse',
      description: description.trim() || 'Délicieuse recette familiale pour 4 portions.',
      proteinType,
      cookingMode,
      timeCategory,
      prepTime: parseInt(prepTime, 10) || 10,
      cookTime: parseInt(cookTime, 10) || 10,
      calories: parseInt(calories, 10) || 450,
      macros: {
        proteins: parseInt(proteins, 10) || 0,
        carbs: parseInt(carbs, 10) || 0,
        fats: parseInt(fats, 10) || 0
      },
      isCompleteMeal,
      isNewWeekly,
      sideDishSuggestion:
        !isCompleteMeal && (sideCarbs.trim() || sideVeggies.trim())
          ? {
              carbs: sideCarbs.trim(),
              veggies: sideVeggies.trim(),
              planchaTip: sideTip.trim()
            }
          : null,
      allergens,
      image: image.trim() || QUICK_IMAGE_PRESETS[0].url,
      planchaTips: planchaTips.trim(),
      ingredients: cleanedIngredients,
      steps: cleanedSteps,
      tags: (() => {
        let currentTags =
          Array.isArray(recipeToEdit?.tags) && recipeToEdit.tags.length > 0
            ? [...recipeToEdit.tags]
            : [cookingMode === 'plancha' ? 'Plancha' : 'Rapide', 'Maison', proteinType];

        if (!currentTags.includes(proteinType)) {
          currentTags.push(proteinType);
        }

        if (isNewWeekly) {
          if (!currentTags.includes('Nouveauté Semaine')) {
            currentTags.unshift('Nouveauté Semaine');
          }
        } else {
          currentTags = currentTags.filter((t) => t !== 'Nouveauté Semaine');
        }
        return currentTags;
      })()
    };

    onSaveRecipe(recipeData);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" id="recipe-editor-modal">
      <div className="modal-content modal-editor-large animate-pop-in" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-drag-handle" />

        {/* Header */}
        <div className="modal-header">
          <div className="modal-header-meta">
            <ChefHat size={22} className="text-accent" />
            <h2 className="editor-modal-title">
              {isEditing ? 'Modifier la Recette' : 'Nouvelle Recette'}
            </h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Fermer">
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="recipe-editor-form">
          {/* =================================================================
              IMPORT RAPIDE : PHOTOS DU LIVRE OU COPIER-COLLER
              ================================================================= */}
          <div className="importer-panel-card">
            <button
              type="button"
              className="importer-collapse-head"
              onClick={() => setShowImporter((prev) => !prev)}
            >
              <div className="importer-head-left">
                <Sparkles size={17} className="text-accent" />
                <span>Import rapide (Photos du livre ou Copier-Coller)</span>
              </div>
              {showImporter ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showImporter && (
              <div className="importer-body animate-fade-in">
                {/* Switch Photos vs Copier-Coller */}
                <div className="importer-tabs-switch">
                  <button
                    type="button"
                    className={`importer-tab-btn ${importMode === 'photos' ? 'is-active' : ''}`}
                    onClick={() => setImportMode('photos')}
                  >
                    <Camera size={15} />
                    <span>Depuis photos</span>
                  </button>
                  <button
                    type="button"
                    className={`importer-tab-btn ${importMode === 'paste' ? 'is-active' : ''}`}
                    onClick={() => setImportMode('paste')}
                  >
                    <ClipboardPaste size={15} />
                    <span>Copier-Coller</span>
                  </button>
                </div>

                {/* Étape 1 commune : Photo du plat */}
                <div className="importer-step-box">
                  <div className="importer-step-row">
                    <div className="importer-step-info">
                      <strong>1. Photo du plat</strong>
                      <span>Sera enregistrée comme image de la recette</span>
                    </div>
                    <label className="btn-secondary-dark btn-compact importer-file-label">
                      <Upload size={15} />
                      <span>Choisir photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleDishPhotoUpload}
                        className="sr-only-input"
                      />
                    </label>
                  </div>
                </div>

                {importMode === 'photos' ? (
                  <>
                    {/* Étape 2 : Photos des ingrédients & étapes */}
                    <div className="importer-step-box">
                      <div className="importer-step-row">
                        <div className="importer-step-info">
                          <strong>2. Photos ingrédients & étapes (1 à 3)</strong>
                          <span>Prenez en photo la page du livre</span>
                        </div>
                        {pagePhotos.length < 3 && (
                          <label className="btn-secondary-dark btn-compact importer-file-label">
                            <Camera size={15} />
                            <span>+ Photo(s)</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handlePagePhotosAdd}
                              className="sr-only-input"
                            />
                          </label>
                        )}
                      </div>

                      {pagePhotos.length > 0 && (
                        <div className="importer-thumbs-row">
                          {pagePhotos.map((p, idx) => (
                            <div key={idx} className="importer-thumb-item">
                              <img src={p.previewUrl} alt={`Page ${idx + 1}`} />
                              <button
                                type="button"
                                className="importer-thumb-remove"
                                onClick={() => handleRemovePagePhoto(idx)}
                                aria-label="Retirer cette photo"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Clé API Gemini locale (pour Vision OCR) */}
                    <div className="importer-key-box">
                      {showKeyInput ? (
                        <div className="form-group">
                          <label htmlFor="gemini-api-key-input">
                            <KeyRound size={13} /> Clé API Gemini (stockée uniquement sur cet appareil) :
                          </label>
                          <div className="importer-key-row">
                            <input
                              id="gemini-api-key-input"
                              type="password"
                              className="form-control"
                              placeholder="AIzaSy..."
                              value={geminiApiKey}
                              onChange={(e) => setGeminiApiKey(e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn-secondary-dark btn-compact"
                              onClick={() => {
                                saveGeminiApiKey(geminiApiKey);
                                if (geminiApiKey.trim()) setShowKeyInput(false);
                              }}
                            >
                              OK
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="importer-key-saved">
                          <span className="text-emerald">
                            <Check size={14} /> Clé API Gemini prête sur cet appareil
                          </span>
                          <button
                            type="button"
                            className="btn-text-muted"
                            onClick={() => setShowKeyInput(true)}
                          >
                            Modifier
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn-accent-primary btn-full"
                      onClick={handleAnalyzePhotos}
                      disabled={isExtracting || pagePhotos.length === 0}
                      id="btn-extract-from-photos"
                    >
                      {isExtracting ? (
                        <>
                          <Loader2 size={17} className="spin-icon" />
                          <span>Extraction en cours...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={17} />
                          <span>Extraire ingrédients & étapes</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    {/* Mode Copier-Coller (100% local, sans clé API) */}
                    <div className="form-group">
                      <label htmlFor="paste-recipe-textarea">
                        2. Collez le texte (ex. depuis Photos iOS *Texte en direct*) :
                      </label>
                      <textarea
                        id="paste-recipe-textarea"
                        rows="6"
                        className="form-control"
                        placeholder={`Ex:\nPoulet teriyaki à la plancha\n\nIngrédients:\n600 g poitrine de poulet\n2 poivrons rouges\n60 ml sauce soya\n\nÉtapes:\n1. Préchauffer la plancha à feu moyen-fort.\n2. Saisir le poulet 6 min par face.`}
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                      />
                    </div>

                    <button
                      type="button"
                      className="btn-accent-primary btn-full"
                      onClick={handleParsePastedText}
                      id="btn-parse-pasted-recipe"
                    >
                      <Sparkles size={17} />
                      <span>Analyser & Pré-remplir la recette</span>
                    </button>
                  </>
                )}

                {importError && (
                  <div className="auth-error-banner">
                    <AlertCircle size={16} />
                    <span>{importError}</span>
                  </div>
                )}

                {importSuccess && (
                  <div className="auth-success-banner">
                    <Check size={16} />
                    <span>{importSuccess}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 1 : Infos Générales */}
          <div className="editor-form-section">
            <h3 className="editor-section-heading">1. Informations Générales & Nutrition</h3>

            <div className="form-group">
              <label htmlFor="recipe-title">Titre de la recette * :</label>
              <input
                id="recipe-title"
                type="text"
                className="form-control"
                placeholder="Ex: Brochettes de poulet mariné au miel et soya"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="recipe-subtitle">Sous-titre / Court descriptif :</label>
              <input
                id="recipe-subtitle"
                type="text"
                className="form-control"
                placeholder="Ex: Tendre et caramélisé, prêt en 15 minutes"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="recipe-desc">Description complète :</label>
              <textarea
                id="recipe-desc"
                rows="2"
                className="form-control"
                placeholder="Description gourmande pour la famille..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label-styled" htmlFor="recipe-is-new-weekly">
                <input
                  type="checkbox"
                  id="recipe-is-new-weekly"
                  checked={isNewWeekly}
                  onChange={(e) => setIsNewWeekly(e.target.checked)}
                />
                <span>
                  <strong>Nouveauté de la semaine ✨</strong> (Met la recette en avant en haut du catalogue)
                </span>
              </label>
            </div>

            <div className="form-row-3cols">
              <div className="form-group">
                <label htmlFor="recipe-protein">Type de Protéine :</label>
                <select
                  id="recipe-protein"
                  className="form-control"
                  value={proteinType}
                  onChange={(e) => setProteinType(e.target.value)}
                >
                  {PROTEIN_TYPES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="recipe-mode">Mode de cuisson :</label>
                <select
                  id="recipe-mode"
                  className="form-control"
                  value={cookingMode}
                  onChange={(e) => setCookingMode(e.target.value)}
                >
                  <option value="plancha">🔥 Plancha</option>
                  <option value="rapide">⚡ Cuisine Rapide (Poêle/Four)</option>
                  <option value="mixte">🍳 Polyvalent (Plancha ou Poêle)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="recipe-cal">Calories (kcal / port.) :</label>
                <input
                  id="recipe-cal"
                  type="number"
                  className="form-control tabular-nums"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  min="50"
                  max="1500"
                />
              </div>
            </div>

            <div className="form-row-3cols">
              <div className="form-group">
                <label htmlFor="recipe-proteins">Protéines (g) :</label>
                <input
                  id="recipe-proteins"
                  type="number"
                  className="form-control tabular-nums"
                  value={proteins}
                  onChange={(e) => setProteins(e.target.value)}
                  min="0"
                  max="200"
                />
              </div>
              <div className="form-group">
                <label htmlFor="recipe-carbs">Glucides (g) :</label>
                <input
                  id="recipe-carbs"
                  type="number"
                  className="form-control tabular-nums"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  min="0"
                  max="300"
                />
              </div>
              <div className="form-group">
                <label htmlFor="recipe-fats">Lipides (g) :</label>
                <input
                  id="recipe-fats"
                  type="number"
                  className="form-control tabular-nums"
                  value={fats}
                  onChange={(e) => setFats(e.target.value)}
                  min="0"
                  max="150"
                />
              </div>
            </div>

            <div className="form-row-2cols">
              <div className="form-group">
                <label htmlFor="recipe-prep-time">Préparation (min) :</label>
                <input
                  id="recipe-prep-time"
                  type="number"
                  className="form-control tabular-nums"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="recipe-cook-time">Cuisson (min) :</label>
                <input
                  id="recipe-cook-time"
                  type="number"
                  className="form-control tabular-nums"
                  value={cookTime}
                  onChange={(e) => setCookTime(e.target.value)}
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Section 2 : Image de la recette */}
          <div className="editor-form-section">
            <div className="section-header-flex">
              <h3 className="editor-section-heading">2. Photo du plat</h3>
              <label className="btn-add-item-small importer-file-label">
                <Camera size={14} />
                <span>Caméra / Galerie</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDishPhotoUpload}
                  className="sr-only-input"
                />
              </label>
            </div>

            <div className="image-editor-container">
              <div className="image-preview-card">
                {image ? (
                  <img
                    src={image}
                    alt="Aperçu"
                    className="image-preview-img"
                    onError={(e) => {
                      e.currentTarget.src = QUICK_IMAGE_PRESETS[0].url;
                    }}
                  />
                ) : (
                  <div className="no-image-box">Pas d'image</div>
                )}
              </div>

              <div className="image-inputs-group">
                <div className="form-group">
                  <label htmlFor="recipe-image-url">URL de l'image (ou importée ci-dessus) :</label>
                  <input
                    id="recipe-image-url"
                    type="text"
                    className="form-control"
                    placeholder="https://... ou photo importée"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                </div>

                <div className="preset-buttons-row">
                  {QUICK_IMAGE_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="preset-btn-chip"
                      onClick={() => setImage(preset.url)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3 : Accompagnement & Conseil Plancha */}
          <div className="editor-form-section">
            <h3 className="editor-section-heading">3. Conseil Plancha & Accompagnement</h3>
            <div className="form-group">
              <label htmlFor="recipe-plancha-tips">Température, temps par face et astuces :</label>
              <textarea
                id="recipe-plancha-tips"
                rows="2"
                className="form-control"
                placeholder="Ex: Plancha à 220°C. Saisir 4 minutes par face."
                value={planchaTips}
                onChange={(e) => setPlanchaTips(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label-styled">
                <input
                  type="checkbox"
                  checked={isCompleteMeal}
                  onChange={(e) => setIsCompleteMeal(e.target.checked)}
                />
                <span>Repas complet tout-en-un (aucun accompagnement requis)</span>
              </label>
            </div>

            {!isCompleteMeal && (
              <div className="form-row-2cols">
                <div className="form-group">
                  <label htmlFor="side-carbs">Féculent suggéré :</label>
                  <input
                    id="side-carbs"
                    type="text"
                    className="form-control"
                    placeholder="Ex: Riz basmati ou grelots rôtis"
                    value={sideCarbs}
                    onChange={(e) => setSideCarbs(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="side-veggies">Légume / Salade :</label>
                  <input
                    id="side-veggies"
                    type="text"
                    className="form-control"
                    placeholder="Ex: Salade grecque croquante"
                    value={sideVeggies}
                    onChange={(e) => setSideVeggies(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4 : Ingrédients */}
          <div className="editor-form-section">
            <div className="section-header-flex">
              <h3 className="editor-section-heading">4. Ingrédients (4 portions)</h3>
              <button type="button" className="btn-add-item-small" onClick={handleAddIngredient}>
                <Plus size={14} />
                <span>Ajouter</span>
              </button>
            </div>

            <div className="editor-ingredients-table">
              {ingredients.map((ing, idx) => (
                <div key={ing.id || idx} className="editor-ingredient-row">
                  <input
                    type="text"
                    placeholder="Nom"
                    className="form-control"
                    value={ing.name}
                    onChange={(e) => handleUpdateIngredient(idx, 'name', e.target.value)}
                    required
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Qté"
                    className="form-control tabular-nums"
                    value={ing.quantity}
                    onChange={(e) => handleUpdateIngredient(idx, 'quantity', e.target.value)}
                  />
                  <select
                    className="form-control"
                    value={ing.unit}
                    onChange={(e) => handleUpdateIngredient(idx, 'unit', e.target.value)}
                  >
                    <option value="g">g</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="L">L</option>
                    <option value="unité">unité</option>
                    <option value="tranche">tranche</option>
                    <option value="botte">botte</option>
                    <option value="boîte">boîte</option>
                    <option value="paquet">paquet</option>
                  </select>
                  <select
                    className="form-control"
                    value={ing.department}
                    onChange={(e) => handleUpdateIngredient(idx, 'department', e.target.value)}
                  >
                    {Object.values(GROCERY_DEPARTMENTS).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.icon} {d.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn-trash-row"
                    onClick={() => handleRemoveIngredient(idx)}
                    aria-label="Supprimer cet ingrédient"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5 : Étapes */}
          <div className="editor-form-section">
            <div className="section-header-flex">
              <h3 className="editor-section-heading">5. Étapes de préparation</h3>
              <button type="button" className="btn-add-item-small" onClick={handleAddStep}>
                <Plus size={14} />
                <span>Ajouter</span>
              </button>
            </div>

            <div className="editor-steps-list">
              {steps.map((step, idx) => (
                <div key={idx} className="editor-step-row">
                  <span className="step-number-tag tabular-nums">{idx + 1}</span>
                  <textarea
                    rows="2"
                    className="form-control"
                    placeholder={`Étape ${idx + 1}...`}
                    value={step}
                    onChange={(e) => handleUpdateStep(idx, e.target.value)}
                    required
                  />
                  <div className="step-actions-vertical">
                    <button
                      type="button"
                      className="btn-step-order"
                      onClick={() => handleMoveStep(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Monter"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-step-order"
                      onClick={() => handleMoveStep(idx, 1)}
                      disabled={idx === steps.length - 1}
                      aria-label="Descendre"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-trash-row"
                      onClick={() => handleRemoveStep(idx)}
                      aria-label="Supprimer l'étape"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 6 : Allergènes */}
          <div className="editor-form-section">
            <h3 className="editor-section-heading">6. Allergènes</h3>
            <div className="allergens-checkboxes-grid">
              {ALLERGENS_LIST.map((alg) => {
                const checked = allergens.includes(alg);
                return (
                  <button
                    key={alg}
                    type="button"
                    className={`allergen-select-pill ${checked ? 'is-checked-alg' : ''}`}
                    onClick={() => toggleAllergen(alg)}
                  >
                    {checked ? '✓ ' : '+ '} {alg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="modal-footer-editor">
            {isEditing && (
              <button
                type="button"
                className="btn-delete-recipe-danger"
                onClick={() => {
                  if (window.confirm(`Êtes-vous sûr de vouloir supprimer la recette "${title}" ?`)) {
                    onDeleteRecipe(recipeToEdit.id);
                  }
                }}
              >
                <Trash2 size={16} />
                <span>Supprimer</span>
              </button>
            )}

            <div className="footer-save-group">
              <button type="button" className="btn-modal-back" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="btn-primary-glow" id="btn-save-recipe-submit">
                <Save size={17} />
                <span>{isEditing ? 'Enregistrer' : 'Créer la recette'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
