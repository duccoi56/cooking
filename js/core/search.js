// Bếp 1 Nồi v14.0.0 — Smart Vietnamese Accent-Insensitive Search & URL Safety
(function () {
  'use strict';
  function safeImageUrl(url) {
    const s = String(url || '').trim();
    if (/^(\.\/|\/|https:\/\/|http:\/\/|data:image\/(?:webp|png|jpeg|jpg|svg\+xml);)/i.test(s)) return s;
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
    ['thit lon', 'thit heo', 'ba chi', 'suon non', 'thit bam'],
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
    const key = recipe.id + ':' + (recipe.title || '').length;
    if (_recipeSearchCache.has(key)) return _recipeSearchCache.get(key);
    const ingText = (recipe.ingredientGroups || []).flatMap(g => (g.items || []).map(i => i.name || '')).join(' ');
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
    // Expand multi-word synonym phrases first
    for (const group of VI_SEARCH_SYNONYMS) {
      if (group.some(term => term === qNorm)) {
        return group.some(term => hasPhrase(hay, term));
      }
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
