// Bếp 1 Nồi v15.3.6 — Smart Vietnamese Accent-Insensitive Search & URL Safety
(function () {
  'use strict';
  function safeImageUrl(url) {
    const s = String(url || '').trim();
    if (/^(\.\/|\/(?!\/)|https:\/\/|http:\/\/|data:image\/(?:webp|png|jpeg|jpg|gif);)/i.test(s)) return s;
    return './images/spicy-combo.webp';
  }

  // V13.2.0: Smart Vietnamese Accent-Insensitive & Culinary Synonym Search
  function normalizeViSearch(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const VI_SEARCH_SYNONYMS = [
    ['xi dau', 'nuoc tuong'],
    ['dau phu', 'dau hu'],
    ['thit lon', 'thit heo'],
    ['bap cai', 'cai thao'],
    ['trai thom', 'qua dua', 'khom'],
    ['ngo ngot', 'bap my', 'ngo non'],
    ['mi tom', 'mi goi'],
    ['hanh hoa', 'hanh la'],
    ['nuoc cot tac', 'nuoc cot chanh'],
    ['sa te', 'tuong ot'],
    ['nam dong co', 'nam huong'],
    ['bo lat', 'bo man']
  ];
  const _recipeSearchCache = new Map();
  function getRecipeSearchHaystack(recipe) {
    const ingItems = (recipe.ingredientGroups || []).flatMap(g => (g.items || []).map(i => i.name || ''));
    const ingText = ingItems.join(' ');
    if (recipe && recipe.isCustom) {
      return ' ' + normalizeViSearch((recipe.title || '') + ' ' + (recipe.flavor || '') + ' ' + ingText) + ' ';
    }
    const key = recipe.id + ':' + (recipe.title || '').length + ':' + ingItems.length;
    if (_recipeSearchCache.has(key)) return _recipeSearchCache.get(key);
    const norm = ' ' + normalizeViSearch((recipe.title || '') + ' ' + (recipe.flavor || '') + ' ' + ingText) + ' ';
    _recipeSearchCache.set(key, norm);
    return norm;
  }
  function hasPhrase(hayPadded, phrase) {
    return hayPadded.includes(' ' + phrase + ' ');
  }
  function matchesSmartSearch(recipe, rawQuery) {
    const qNorm = normalizeViSearch(rawQuery);
    if (!qNorm) return true;
    const hay = getRecipeSearchHaystack(recipe);
    if (hasPhrase(hay, qNorm)) return true;
    // Expand multi-word synonym phrases both for exact queries and multi-word queries
    let remainingQuery = ' ' + qNorm + ' ';
    const requiredSynonymGroups = [];
    for (const group of VI_SEARCH_SYNONYMS) {
      const matchedTerm = group.find(term => remainingQuery.includes(' ' + term + ' '));
      if (matchedTerm) {
        requiredSynonymGroups.push(group);
        remainingQuery = remainingQuery.replace(' ' + matchedTerm + ' ', ' ');
      }
    }
    if (requiredSynonymGroups.length > 0) {
      const synOk = requiredSynonymGroups.every(group => group.some(term => hasPhrase(hay, term)));
      if (!synOk) return false;
      const restTokens = remainingQuery.trim().split(/\s+/).filter(Boolean);
      if (restTokens.length === 0) return true;
      return restTokens.every(tok => (tok.length <= 2 ? hasPhrase(hay, tok) : hay.includes(' ' + tok)));
    }
    // Token-by-token AND match with word-boundary precision
    const tokens = qNorm.split(' ').filter(Boolean);
    return tokens.every(tok => {
      if (tok.length <= 2) return hasPhrase(hay, tok);
      return hay.includes(' ' + tok);
    });
  }

  window.BepCore = {
    safeImageUrl,
    normalizeViSearch,
    VI_SEARCH_SYNONYMS,
    getRecipeSearchHaystack,
    matchesSmartSearch
  };
})();
