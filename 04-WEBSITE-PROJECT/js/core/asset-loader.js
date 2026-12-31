/**
 * MIDNIGHT CARNIVAL - Centralized Asset Loader & Manifest Resolver
 * Never hardcode asset paths across unrelated UI modules; resolve via data/asset-manifest.json.
 */

class AssetLoader {
  constructor() {
    this._manifest = null;
    this._byId = new Map();
    this._preloaded = new Set();
  }

  async init() {
    if (this._manifest) return this._manifest;
    try {
      const res = await fetch('./data/asset-manifest.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this._manifest = await res.json();
      for (const entry of this._manifest.assets || []) {
        this._byId.set(entry.id, entry);
      }
    } catch (err) {
      console.error('[AssetLoader] Failed to load asset-manifest.json:', err);
      this._manifest = { assets: [] };
    }
    return this._manifest;
  }

  getEntry(assetId) {
    return this._byId.get(assetId) || null;
  }

  getUrl(assetId, { preferFallback = false } = {}) {
    const entry = this._byId.get(assetId);
    if (!entry) return '';
    const rel = preferFallback && entry.fallback_filename
      ? entry.fallback_filename
      : entry.extracted_filename;
    return rel ? `./${rel}` : '';
  }

  getByCategory(category) {
    if (!this._manifest) return [];
    return this._manifest.assets.filter((a) => a.category === category);
  }

  preload(assetIds = []) {
    assetIds.forEach((id) => {
      const url = this.getUrl(id);
      if (!url || this._preloaded.has(url)) return;
      this._preloaded.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    });
  }
}

export const assetLoader = new AssetLoader();
