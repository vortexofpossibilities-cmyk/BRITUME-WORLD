import React, { useEffect, useState } from 'react';
import {
  Search, Globe2, Image as ImageIcon, Video, Newspaper,
  MapPin, ShoppingBag, ExternalLink, ArrowUpRight, LoaderCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const TABS = [
  { id: 'web', label: 'All', icon: Globe2 },
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'videos', label: 'Videos', icon: Video },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'places', label: 'Places', icon: MapPin },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag }
];

function getHost(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return ''; }
}

function extractResults(data, category) {
  if (!data) return [];
  if (category === 'web') return data.web?.results || data.results || [];
  if (category === 'images') return data.results || data.images?.results || [];
  if (category === 'videos') return data.results || data.videos?.results || [];
  if (category === 'news') return data.results || data.news?.results || [];
  if (category === 'places') return data.results || data.places?.results || [];
  if (category === 'shopping') return data.web?.results || data.results || [];
  return [];
}

function resultUrl(item) {
  return item.url || item.link || item.website || item.provider_url || '';
}

function resultTitle(item) {
  return item.title || item.name || item.description || 'Untitled result';
}

function resultDescription(item) {
  return item.description || item.snippet || item.address || item.extra_snippets?.[0] || '';
}

function resultImage(item) {
  return item.thumbnail?.src || item.thumbnail || item.properties?.url ||
    item.image?.src || item.images?.[0]?.src || item.thumbnail_url || '';
}

export default function SearchPage({ initialQuery = '', onBack }) {
  const [term, setTerm] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState('web');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchedTerm, setSearchedTerm] = useState('');

  const runSearch = async (searchTerm = term, category = activeTab) => {
    const q = searchTerm.trim();
    if (!q) return;
    setLoading(true);
    setError('');
    setResults([]);
    setSearchedTerm(q);

    try {
      const { data, error: functionError } = await supabase.functions.invoke(
        'brave-search',
        { body: { q, category, country: 'ALL', count: 20 } }
      );
      if (functionError) throw functionError;
      if (data?.error) throw new Error(data.error);
      setResults(extractResults(data, category));
    } catch (err) {
      setError(err.message || 'Search could not be completed. Check the search service setup.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery?.trim()) runSearch(initialQuery, 'web');
    // Initial search is intentionally run once when this page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeTab = tab => {
    setActiveTab(tab);
    if (term.trim()) runSearch(term, tab);
  };

  return (
    <section className="content-panel britume-search-page">
      <div className="britume-search-heading">
        <div>
          <span className="eyebrow">BRITUME WORLD SEARCH</span>
          <h1>Explore the world</h1>
          <p>Search websites, images, videos, news and places.</p>
        </div>
        {onBack && <button className="secondary-button" onClick={onBack}>Back</button>}
      </div>

      <form className="britume-search-form" onSubmit={e => { e.preventDefault(); runSearch(term, activeTab); }}>
        <Search size={19} />
        <input value={term} onChange={e => setTerm(e.target.value)} placeholder="Search anything worldwide..." aria-label="Search the web" />
        <button type="submit" disabled={loading || !term.trim()}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      <div className="britume-search-tabs" role="tablist" aria-label="Search categories">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              type="button"
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? 'active' : ''}
              onClick={() => changeTab(tab.id)}
            >
              <Icon size={16} /> {tab.label}
            </button>
          );
        })}
      </div>

      {searchedTerm && <p className="britume-search-caption">Results for <b>{searchedTerm}</b></p>}
      {loading && <div className="britume-search-state"><LoaderCircle size={22} /> Searching the web…</div>}
      {!loading && error && <div className="britume-search-state error">{error}</div>}
      {!loading && !error && searchedTerm && results.length === 0 && (
        <div className="britume-search-state">No results were returned for this category.</div>
      )}

      {!loading && !error && results.length > 0 && (
        <div className={activeTab === 'images' ? 'britume-image-results' : 'britume-search-results'}>
          {results.map((item, index) => {
            const url = resultUrl(item);
            const title = resultTitle(item);
            const description = resultDescription(item);
            const image = resultImage(item);
            const isImage = activeTab === 'images';
            const isVideo = activeTab === 'videos';
            return (
              <article className={isImage ? 'britume-image-result' : 'britume-search-result'} key={item.id || url || `${title}-${index}`}>
                {isImage && image && (
                  <a href={url || image} target="_blank" rel="noreferrer" className="britume-result-image-link">
                    <img src={image} alt={title} loading="lazy" />
                  </a>
                )}
                {isVideo && image && <img className="britume-video-thumb" src={image} alt="" loading="lazy" />}
                <div className="britume-result-copy">
                  <small className="britume-result-domain">{item.meta_url?.hostname || getHost(url) || item.source || 'BRITUME result'}</small>
                  <h3>{url ? <a href={url} target="_blank" rel="noreferrer">{title}</a> : title}</h3>
                  {description && <p>{description}</p>}
                  {item.age && <small className="britume-result-age">{item.age}</small>}
                  {url && <a className="britume-result-open" href={url} target="_blank" rel="noreferrer">Open source <ArrowUpRight size={14} /></a>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="britume-search-disclaimer">
        Search results are supplied by Brave Search. Availability and coverage depend on the provider's index and API plan.
      </p>
    </section>
  );
}
