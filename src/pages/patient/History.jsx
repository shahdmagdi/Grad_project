import React, { useState, useEffect, useCallback } from 'react';
import detectionService from '../../services/detectionService';

// ── Helpers ───────────────────────────────────────────────

const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const PREDICTION_META = {
  normal:    { label: 'Normal',    bg: '#DCFCE7', color: '#166534', icon: '✅' },
  benign:    { label: 'Benign',    bg: '#FEF9C3', color: '#854D0E', icon: '⚠️' },
  malignant: { label: 'Malignant', bg: '#FEE2E2', color: '#991B1B', icon: '🔴' },
};

const PredictionBadge = ({ prediction }) => {
  const meta = PREDICTION_META[prediction] || { label: prediction, bg: '#F3F4F6', color: '#374151', icon: '❓' };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: meta.bg, color: meta.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
      {meta.icon} {meta.label}
    </span>
  );
};

const ConfidenceBar = ({ value, prediction }) => {
  const color = prediction === 'normal' ? '#16A34A' : prediction === 'benign' ? '#CA8A04' : '#DC2626';
  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '12px', color: '#666' }}>Confidence</span>
        <span style={{ fontSize: '12px', fontWeight: '600', color }}>{value?.toFixed(1)}%</span>
      </div>
      <div style={{ height: '6px', backgroundColor: '#F3F4F6', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, backgroundColor: color, borderRadius: '99px', transition: 'width 0.6s ease' }} />
      </div>
    </div>
  );
};

const ProbabilityRow = ({ label, value, isTop }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
    <span style={{ fontSize: '12px', color: '#555', textTransform: 'capitalize' }}>{label}</span>
    <span style={{ fontSize: '12px', fontWeight: isTop ? '700' : '400', color: isTop ? '#831843' : '#777' }}>
      {value?.toFixed(1)}%
    </span>
  </div>
);

// ══════════════════════════════════════════════════════════
//  SINGLE SCAN CARD
// ══════════════════════════════════════════════════════════

const ScanCard = ({ scan, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this scan?')) return;
    setDeleting(true);
    try {
      await detectionService.deleteScan(scan.scan_id);
      onDelete(scan.scan_id);
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  const probs = scan.probabilities || {};

  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 2px 12px rgba(131,24,67,0.07)', overflow: 'hidden', border: '1px solid #F9D5E5' }}>
      {/* Header */}
      <div onClick={() => setExpanded(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', cursor: 'pointer', userSelect: 'none' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, backgroundColor: '#FCE7F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
          {!imgError && scan.image_url
            ? <img src={scan.image_url} alt="scan" onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : '🩻'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#831843', textTransform: 'capitalize', backgroundColor: '#FCE7F3', padding: '2px 10px', borderRadius: '99px' }}>
              {scan.image_type}
            </span>
            {!scan.mental_health_mode && scan.prediction && <PredictionBadge prediction={scan.prediction} />}
            {scan.mental_health_mode && (
              <span style={{ fontSize: '12px', backgroundColor: '#EDE9FE', color: '#5B21B6', padding: '2px 10px', borderRadius: '99px' }}>🧠 Mental Health Mode</span>
            )}
          </div>
          <div style={{ fontSize: '12px', color: '#888' }}>{formatDate(scan.created_at)}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button onClick={handleDelete} disabled={deleting} style={{ background: 'none', border: '1px solid #FCA5A5', borderRadius: '8px', padding: '5px 10px', color: '#DC2626', fontSize: '12px', cursor: deleting ? 'not-allowed' : 'pointer', opacity: deleting ? 0.5 : 1 }}>
            {deleting ? '…' : '🗑 Delete'}
          </button>
          <span style={{ fontSize: '18px', color: '#C084AC', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ borderTop: '1px solid #FCE7F3', padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', backgroundColor: '#FFFAFA' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#831843', marginBottom: '10px' }}>Scan Image</div>
            {scan.image_url && !imgError
              ? <img src={scan.image_url} alt="Full scan" onError={() => setImgError(true)} style={{ width: '100%', borderRadius: '10px', objectFit: 'cover', maxHeight: '240px' }} />
              : <div style={{ width: '100%', height: '160px', backgroundColor: '#FCE7F3', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px' }}>🩻</div>
            }
          </div>
          <div>
            {scan.mental_health_mode ? (
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#831843', marginBottom: '10px' }}>Recommendation</div>
                <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.6' }}>{scan.recommendation}</p>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#831843', marginBottom: '10px' }}>Results</div>
                <ConfidenceBar value={scan.confidence} prediction={scan.prediction} />
                {Object.keys(probs).length > 0 && (
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>Class probabilities</div>
                    <div style={{ backgroundColor: '#fff', border: '1px solid #F9D5E5', borderRadius: '10px', padding: '10px 14px' }}>
                      {Object.entries(probs).map(([cls, val]) => (
                        <ProbabilityRow key={cls} label={cls} value={val} isTop={cls === scan.prediction} />
                      ))}
                    </div>
                  </div>
                )}
                {scan.recommendation && (
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>Recommendation</div>
                    <p style={{ fontSize: '13px', color: '#555', lineHeight: '1.6', margin: 0 }}>{scan.recommendation}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════
//  MULTIMODAL SCAN CARD
// ══════════════════════════════════════════════════════════

const MultimodalCard = ({ scan }) => {
  const [expanded, setExpanded] = useState(false);
  const probs = scan.probabilities || {};
  const meta  = PREDICTION_META[scan.prediction] || { label: scan.prediction, bg: '#F3F4F6', color: '#374151', icon: '❓' };

  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 2px 12px rgba(131,24,67,0.07)', overflow: 'hidden', border: '2px solid #EDE9FE' }}>
      {/* Header */}
      <div onClick={() => setExpanded(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', cursor: 'pointer', userSelect: 'none' }}>
        {/* Dual thumbnail */}
        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
          {[scan.ultrasound_image_url, scan.mammogram_image_url].map((url, i) => (
            <div key={i} style={{ width: '26px', height: '56px', borderRadius: i === 0 ? '8px 0 0 8px' : '0 8px 8px 0', overflow: 'hidden', backgroundColor: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
              {url ? <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.currentTarget.style.display = 'none'; }} /> : (i === 0 ? '🔊' : '🩻')}
            </div>
          ))}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#5B21B6', backgroundColor: '#EDE9FE', padding: '2px 10px', borderRadius: '99px' }}>
              🔬 Multimodal
            </span>
            {!scan.mental_health_mode && scan.prediction && <PredictionBadge prediction={scan.prediction} />}
            {scan.mental_health_mode && (
              <span style={{ fontSize: '12px', backgroundColor: '#EDE9FE', color: '#5B21B6', padding: '2px 10px', borderRadius: '99px' }}>🧠 Mental Health Mode</span>
            )}
          </div>
          <div style={{ fontSize: '12px', color: '#888' }}>{formatDate(scan.created_at)}</div>
        </div>

        <span style={{ fontSize: '18px', color: '#C084AC', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ borderTop: '1px solid #EDE9FE', padding: '20px', backgroundColor: '#FAFAFF' }}>
          {/* Images side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            {[
              { url: scan.ultrasound_image_url, label: '🔊 Ultrasound' },
              { url: scan.mammogram_image_url,  label: '🩻 Mammogram'  },
            ].map(({ url, label }) => (
              <div key={label}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#5B21B6', marginBottom: '6px' }}>{label}</div>
                {url
                  ? <img src={url} alt={label} style={{ width: '100%', borderRadius: '10px', objectFit: 'cover', maxHeight: '160px' }} />
                  : <div style={{ width: '100%', height: '100px', backgroundColor: '#EDE9FE', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>{label.slice(0, 2)}</div>
                }
              </div>
            ))}
          </div>

          {/* Results */}
          {scan.mental_health_mode ? (
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#831843', marginBottom: '8px' }}>Recommendation</div>
              <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.6', margin: 0 }}>{scan.recommendation}</p>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#831843', marginBottom: '10px' }}>Fusion Results</div>
              <ConfidenceBar value={scan.confidence} prediction={scan.prediction} />

              {Object.keys(probs).length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>Class probabilities</div>
                  <div style={{ backgroundColor: '#fff', border: '1px solid #EDE9FE', borderRadius: '10px', padding: '10px 14px' }}>
                    {Object.entries(probs).map(([cls, val]) => (
                      <ProbabilityRow key={cls} label={cls} value={val} isTop={cls === scan.prediction} />
                    ))}
                  </div>
                </div>
              )}

              {scan.recommendation && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>Recommendation</div>
                  <p style={{ fontSize: '13px', color: '#555', lineHeight: '1.6', margin: 0 }}>{scan.recommendation}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════
//  HISTORY PAGE
// ══════════════════════════════════════════════════════════

const FILTERS = [
  { key: 'all',        label: 'All Scans' },
  { key: 'ultrasound', label: '🔊 Ultrasound' },
  { key: 'mammogram',  label: '🩻 Mammogram' },
  { key: 'multimodal', label: '🔬 Multimodal' },
];

const History = () => {
  const [scans,      setScans]      = useState([]);
  const [multimodal, setMultimodal] = useState([]);
  const [filter,     setFilter]     = useState('all');
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Always fetch without type filter — we filter client-side so multimodal tab works
      const data = await detectionService.getScanHistory();
      setScans(data.history   || []);
      setMultimodal(data.multimodal || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleDeleteScan = (deletedId) => setScans(prev => prev.filter(s => s.scan_id !== deletedId));

  // ── Client-side filtering ──────────────────────────────
  const visibleScans = filter === 'multimodal' ? [] :
    filter === 'all' ? scans :
    scans.filter(s => s.image_type === filter);

  const visibleMultimodal = (filter === 'all' || filter === 'multimodal') ? multimodal : [];

  const totalVisible = visibleScans.length + visibleMultimodal.length;

  // Merge and sort by date for "All" view
  const allItems = filter === 'all'
    ? [
        ...visibleScans.map(s => ({ ...s, _type: 'single' })),
        ...visibleMultimodal.map(m => ({ ...m, _type: 'multimodal' })),
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    : null;

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#831843', margin: 0 }}>🩺 Scan History</h1>
        {!loading && !error && (
          <span style={{ fontSize: '14px', color: '#9D174D', fontWeight: '500' }}>
            {totalVisible} scan{totalVisible !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: '8px 18px', borderRadius: '99px',
            border: filter === f.key ? '2px solid #831843' : '1.5px solid #E5C4D2',
            backgroundColor: filter === f.key ? '#831843' : '#fff',
            color: filter === f.key ? '#fff' : '#831843',
            fontSize: '13px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s',
          }}>{f.label}</button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{ backgroundColor: '#FEE2E2', color: '#991B1B', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>⚠️ {error}</span>
          <button onClick={fetchHistory} style={{ background: 'none', border: 'none', color: '#991B1B', cursor: 'pointer', fontWeight: '600' }}>Retry</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#C084AC', fontSize: '16px' }}>Loading scans…</div>
      )}

      {/* Empty */}
      {!loading && !error && totalVisible === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9D174D' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🩻</div>
          <h3 style={{ fontWeight: '600', marginBottom: '8px' }}>No scans yet</h3>
          <p style={{ fontSize: '14px', color: '#BE185D' }}>
            {filter !== 'all' ? `No ${filter} scans found. Try a different filter.` : 'Upload your first scan to see results here.'}
          </p>
        </div>
      )}

      {/* All tab — merged + date-sorted */}
      {!loading && !error && filter === 'all' && allItems && allItems.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {allItems.map(item =>
            item._type === 'multimodal'
              ? <MultimodalCard key={`mm-${item.multimodal_id}`} scan={item} />
              : <ScanCard key={item.scan_id} scan={item} onDelete={handleDeleteScan} />
          )}
        </div>
      )}

      {/* Ultrasound / Mammogram tab */}
      {!loading && !error && filter !== 'all' && filter !== 'multimodal' && visibleScans.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {visibleScans.map(scan => (
            <ScanCard key={scan.scan_id} scan={scan} onDelete={handleDeleteScan} />
          ))}
        </div>
      )}

      {/* Multimodal tab */}
      {!loading && !error && filter === 'multimodal' && visibleMultimodal.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {visibleMultimodal.map(scan => (
            <MultimodalCard key={`mm-${scan.multimodal_id}`} scan={scan} />
          ))}
        </div>
      )}
    </div>
  );
};

export default History;