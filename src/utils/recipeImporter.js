import { PROTEIN_TYPES } from '../data/recipes';

const GEMINI_API_KEY_STORAGE = 'plancha_master_gemini_api_key';

export function getStoredGeminiApiKey() {
  try {
    return localStorage.getItem(GEMINI_API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(key) {
  try {
    const trimmed = (key || '').trim();
    if (!trimmed) {
      localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    } else {
      localStorage.setItem(GEMINI_API_KEY_STORAGE, trimmed);
    }
  } catch (e) {
    console.error('Erreur sauvegarde clé Gemini:', e);
  }
}

/**
 * Compresse et redimensionne une image (caméra / galerie) en JPEG léger
 * adapté à Firestore (< 150 Ko) ou à l'analyse Vision.
 */
export function compressImageFile(file, maxWidth = 800, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format d\'image non supporté.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({
          dataUrl,
          base64,
          mimeType: 'image/jpeg'
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Déduit automatiquement le rayon d'épicerie Québec à partir du nom d'un ingrédient
 */
export function guessGroceryDepartment(name = '') {
  const n = name.toLowerCase();

  if (
    /(poulet|dinde|porc|b[oœ]uf|steak|bavette|saucisse|bacon|jambon|agneau|veau|canard|saumon|truite|morue|tilapia|thon|crevette|pétoncle|calmar|homard|poisson|viande|haché|côtelette|filet|escalope)/.test(n)
  ) {
    return 'viandes';
  }

  if (
    /(lait|crème|beurre|fromage|cheddar|mozzarella|parmesan|feta|halloumi|yogourt|yaourt|oeuf|œuf|tofu|tempeh|ricotta|brie|chèvre)/.test(n)
  ) {
    return 'produits_laitiers';
  }

  if (/(surgelé|congelé|glacé|edamame|petits pois surgelés)/.test(n)) {
    return 'surgeles';
  }

  if (
    /(oignon|ail|échalote|poivron|tomate|courgette|zucchini|brocoli|chou|carotte|céleri|champignon|épinard|laitue|salade|roquette|concombre|avocat|citron|lime|orange|pomme|mangue|ananas|coriandre|persil|basilic|menthe|ciboulette|thym|romarin|gingembre|jalapeno|piment|asperge|haricot vert|patate|pomme de terre|grelot|maïs|aubergine|poireau|radis|fenouil|bok choy)/.test(n)
  ) {
    return 'fruits_legumes';
  }

  return 'non_perissable';
}

/**
 * Déduit le type de protéine officiel PlanchaMaster à partir du titre / ingrédients
 */
export function guessProteinType(text = '') {
  const t = text.toLowerCase();
  if (/(crevette|pétoncle|calmar|homard)/.test(t)) return 'Crevettes';
  if (/(saumon|truite|morue|tilapia|poisson|thon)/.test(t)) return 'Saumon & Poissons';
  if (/(b[oœ]uf|steak|bavette|burger|entrecôte|flanc)/.test(t)) return 'Boeuf haché';
  if (/(filet de porc|côtelette de porc|longe de porc|porc effiloché)/.test(t)) return 'Filet de porc';
  if (/(porc|bacon|saucisse|jambon)/.test(t)) return 'Porc haché';
  if (/(dinde|canard)/.test(t)) return 'Dinde & Volailles';
  if (/(poulet|volaille)/.test(t)) return 'Poitrine de Poulet';
  if (/(tofu|tempeh)/.test(t)) return 'Tofu';
  if (/(végé|halloumi|pois chiche|lentille|légume)/.test(t)) return 'Végétarien';
  return PROTEIN_TYPES[0];
}

function normalizeUnit(rawUnit = '') {
  const u = rawUnit.toLowerCase().replace(/\./g, '').trim();
  if (!u) return 'unité';
  if (u === 'g' || u === 'gr' || u === 'gramme' || u === 'grammes') return 'g';
  if (u === 'kg' || u === 'kilo' || u === 'kilos') return 'kg';
  if (u === 'ml' || u === 'millilitre' || u === 'millilitres') return 'ml';
  if (u === 'l' || u === 'litre' || u === 'litres') return 'L';
  if (u === 'tranche' || u === 'tranches') return 'tranche';
  if (u === 'botte' || u === 'bottes' || u === 'bouquet') return 'botte';
  if (u === 'boîte' || u === 'boîtes' || u === 'boite' || u === 'boites' || u === 'conserve') return 'boîte';
  if (u === 'paquet' || u === 'paquets' || u === 'sac' || u === 'sacs') return 'paquet';
  // Pour c. à soupe / c. à thé / tasses / lb / oz, on convertit en ml ou g si pratique ou on garde unité
  if (u.includes('soupe') || u === 'cas' || u === 'tbsp') return 'ml';
  if (u.includes('thé') || u.includes('the') || u.includes('café') || u === 'cat' || u === 'tsp') return 'ml';
  if (u.includes('tasse') || u === 'cup' || u === 'cups') return 'ml';
  if (u === 'lb' || u === 'lbs' || u === 'livre' || u === 'livres') return 'g';
  if (u === 'oz' || u === 'once' || u === 'onces') return 'g';
  return 'unité';
}

function parseFractionNumber(str = '') {
  const cleaned = str
    .replace('½', ' 0.5')
    .replace('¼', ' 0.25')
    .replace('¾', ' 0.75')
    .replace('⅓', ' 0.33')
    .replace('⅔', ' 0.67')
    .replace(',', '.')
    .trim();

  const parts = cleaned.split(/\s+/);
  let total = 0;
  for (const part of parts) {
    if (part.includes('/')) {
      const [num, den] = part.split('/').map(Number);
      if (num && den) total += num / den;
    } else {
      const n = parseFloat(part);
      if (!Number.isNaN(n)) total += n;
    }
  }
  return total > 0 ? +total.toFixed(1) : 1;
}

function parseIngredientLine(line, idx) {
  const cleaned = line.replace(/^[-•*▪◦]\s*/, '').trim();
  if (!cleaned) return null;

  // Match leading quantity + optional unit + ingredient name
  const regex =
    /^(\d+(?:[.,/]\d+)?(?:\s+\d+\/\d+)?|[½¼¾⅓⅔])\s*(kg|g|gr|grammes?|ml|l|litres?|c\.\s*à\s*soupe|c\.\s*à\s*thé|c\.\s*à\s*café|cuillères?\s*à\s*soupe|cuillères?\s*à\s*thé|tasses?|cups?|tbsp|tsp|lb|lbs|livres?|oz|onces?|tranches?|bottes?|boîtes?|boites?|paquets?|sacs?|unités?)?\s*(?:de\s+|d['’])?(.+)$/i;

  const match = cleaned.match(regex);
  if (match) {
    let qty = parseFractionNumber(match[1]);
    const rawUnit = (match[2] || '').toLowerCase();
    const name = match[3].trim();
    const unit = normalizeUnit(rawUnit);

    // Conversions pratiques vers métrique (pour le cumul groceryEngine)
    if (rawUnit.includes('soupe') || rawUnit === 'tbsp') qty = Math.round(qty * 15);
    else if (rawUnit.includes('thé') || rawUnit.includes('the') || rawUnit.includes('café') || rawUnit === 'tsp') qty = Math.round(qty * 5);
    else if (rawUnit.includes('tasse') || rawUnit.includes('cup')) qty = Math.round(qty * 250);
    else if (rawUnit === 'lb' || rawUnit === 'lbs' || rawUnit.includes('livre')) qty = Math.round(qty * 454);
    else if (rawUnit === 'oz' || rawUnit.includes('once')) qty = Math.round(qty * 28);

    return {
      id: `ing-imp-${Date.now()}-${idx}`,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      quantity: qty,
      unit,
      department: guessGroceryDepartment(name)
    };
  }

  return {
    id: `ing-imp-${Date.now()}-${idx}`,
    name: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
    quantity: 1,
    unit: 'unité',
    department: guessGroceryDepartment(cleaned)
  };
}

/**
 * Parse un texte brut copié-collé (ex: iOS Live Text depuis une photo de livre)
 * en recette structurée PlanchaMaster.
 */
export function parseRecipeFromText(rawText = '') {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return null;
  }

  let title = '';
  let prepTime = 15;
  let cookTime = 12;
  const ingredientLines = [];
  const stepLines = [];

  let section = 'header'; // 'header' | 'ingredients' | 'steps'

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Detect section headers
    if (/^(ingr[ée]dients?|pour\s+\d+\s+personnes?|liste\s+d['’]ingr[ée]dients)\s*:?$/i.test(lower)) {
      section = 'ingredients';
      continue;
    }
    if (/^([ée]tapes?|pr[ée]paration|instructions?|m[ée]thode|marche\s+[àa]\s+suivre|cuisson)\s*:?$/i.test(lower)) {
      section = 'steps';
      continue;
    }

    // Detect prep / cook times in header
    const prepMatch = lower.match(/pr[ée]p(?:aration|a)?\s*:?\s*(\d+)\s*min/);
    if (prepMatch) {
      prepTime = parseInt(prepMatch[1], 10) || prepTime;
      continue;
    }
    const cookMatch = lower.match(/cuisson\s*:?\s*(\d+)\s*min/);
    if (cookMatch) {
      cookTime = parseInt(cookMatch[1], 10) || cookTime;
      continue;
    }

    if (section === 'header') {
      if (!title) {
        title = line.replace(/^#+\s*/, '');
      } else if (/^(\d+|[½¼¾]|[-•*])/.test(line) && line.length < 95) {
        section = 'ingredients';
        ingredientLines.push(line);
      } else if (line.length > 95) {
        section = 'steps';
        stepLines.push(line);
      }
    } else if (section === 'ingredients') {
      // Heuristic: if a numbered long paragraph starts, we entered steps
      if (/^\d+[.)]\s+[A-ZÉÈÊÀÂÇ]/.test(line) && line.length > 45) {
        section = 'steps';
        stepLines.push(line.replace(/^\d+[.)]\s*/, ''));
      } else {
        ingredientLines.push(line);
      }
    } else {
      stepLines.push(line.replace(/^\d+[.)\-:]\s*/, ''));
    }
  }

  const ingredients = ingredientLines
    .map((l, idx) => parseIngredientLine(l, idx))
    .filter(Boolean);

  const combinedText = `${title} ${ingredients.map((i) => i.name).join(' ')}`;

  return {
    title: title || 'Nouvelle recette plancha',
    subtitle: 'Importée depuis votre livre de recettes',
    description: `Recette importée (${ingredients.length} ingrédients, ${stepLines.length} étapes).`,
    proteinType: guessProteinType(combinedText),
    cookingMode: 'plancha',
    prepTime,
    cookTime,
    ingredients: ingredients.length > 0 ? ingredients : undefined,
    steps: stepLines.length > 0 ? stepLines : undefined
  };
}

/**
 * Extrait une recette complète structurée depuis 1 à 3 photos (pages du livre)
 * via l'API Gemini 2.5 Flash Vision (clé API stockée localement par l'utilisateur).
 */
export async function extractRecipeFromPhotos(photoFiles = [], apiKey) {
  const key = (apiKey || getStoredGeminiApiKey()).trim();
  if (!key) {
    throw new Error('Veuillez renseigner votre clé API Gemini pour analyser les photos automatiquement.');
  }
  if (!photoFiles || photoFiles.length === 0) {
    throw new Error('Ajoutez au moins une photo contenant les ingrédients et/ou les étapes.');
  }

  // Compresse les photos de texte à 1400px pour un OCR net et rapide
  const compressed = await Promise.all(
    photoFiles.map((file) => compressImageFile(file, 1400, 0.82))
  );

  const prompt = `Tu es un assistant culinaire québécois pour l'application PlanchaMaster.
Analyse les photos de recette fournies et retourne STRICTEMENT un objet JSON valide (sans markdown) avec cette structure exacte :
{
  "title": "Titre de la recette en français",
  "subtitle": "Court sous-titre gourmand (max 10 mots)",
  "description": "Courte description en 1-2 phrases",
  "proteinType": "Choisis EXACTEMENT une valeur parmi : ${PROTEIN_TYPES.join(' | ')}",
  "cookingMode": "plancha",
  "prepTime": 15,
  "cookTime": 12,
  "calories": 480,
  "macros": { "proteins": 35, "carbs": 35, "fats": 18 },
  "planchaTips": "Conseil de température ou astuce plancha tiré de la recette",
  "allergens": [],
  "ingredients": [
    {
      "name": "Nom propre de l'ingrédient en français",
      "quantity": 500,
      "unit": "g | kg | ml | L | unité | tranche | botte | boîte | paquet",
      "department": "fruits_legumes | viandes | produits_laitiers | non_perissable | surgeles"
    }
  ],
  "steps": [
    "Étape 1 claire et concise...",
    "Étape 2..."
  ]
}
Standardise les quantités pour 4 portions si possible et convertis les unités impériales (tasses, c. à soupe, lb, oz) en unités métriques (ml, g) lorsque c'est naturel.`;

  const parts = [
    { text: prompt },
    ...compressed.map((img) => ({
      inlineData: {
        mimeType: img.mimeType,
        data: img.base64
      }
    }))
  ];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Erreur Gemini (${response.status}) : vérifiez votre clé API. ${errBody.slice(0, 120)}`);
  }

  const json = await response.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Aucune réponse reçue de Gemini. Essayez avec une photo plus nette.');
  }

  const parsed = JSON.parse(rawText);
  const validProtein = PROTEIN_TYPES.includes(parsed.proteinType)
    ? parsed.proteinType
    : guessProteinType(`${parsed.title || ''} ${(parsed.ingredients || []).map((i) => i.name).join(' ')}`);

  const validDepts = new Set(['fruits_legumes', 'viandes', 'produits_laitiers', 'non_perissable', 'surgeles']);
  const ingredients = Array.isArray(parsed.ingredients)
    ? parsed.ingredients.map((ing, idx) => ({
        id: `ing-ai-${Date.now()}-${idx}`,
        name: (ing.name || '').trim(),
        quantity: parseFloat(ing.quantity) || 1,
        unit: normalizeUnit(ing.unit || 'unité'),
        department: validDepts.has(ing.department) ? ing.department : guessGroceryDepartment(ing.name)
      })).filter((i) => i.name)
    : [];

  return {
    title: parsed.title || 'Recette importée',
    subtitle: parsed.subtitle || 'Recette à la plancha',
    description: parsed.description || '',
    proteinType: validProtein,
    cookingMode: ['plancha', 'rapide', 'mixte'].includes(parsed.cookingMode) ? parsed.cookingMode : 'plancha',
    prepTime: parseInt(parsed.prepTime, 10) || 15,
    cookTime: parseInt(parsed.cookTime, 10) || 12,
    calories: parseInt(parsed.calories, 10) || 480,
    macros: parsed.macros || { proteins: 35, carbs: 35, fats: 18 },
    planchaTips: parsed.planchaTips || '',
    allergens: Array.isArray(parsed.allergens) ? parsed.allergens : [],
    ingredients,
    steps: Array.isArray(parsed.steps) ? parsed.steps.filter((s) => typeof s === 'string' && s.trim()) : []
  };
}
