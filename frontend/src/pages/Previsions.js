import React, { useEffect, useState } from 'react';
import API from '../services/api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
  AreaChart, Area
} from 'recharts';

function Previsions() {
  const [previsions, setPrevisions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');

  const fetchPrevisions = async () => {
    try {
      const res = await API.get('/prevision');
      setPrevisions(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchPrevisions(); }, []);

  const lancerETL = async () => {
    setRunning(true);
    setMessage('');
    try {
      await API.post('/etl/run');
      setMessage('✅ Pipeline ETL exécuté avec succès ! Les prévisions ont été mises à jour.');
      await fetchPrevisions();
    } catch (err) {
      setMessage('❌ Erreur lors de l\'exécution du pipeline.');
    }
    setRunning(false);
  };

  if (loading) return (
    <div style={styles.loading}>
      <div style={styles.loadingSpinner}>🔮</div>
      <div>Chargement des prévisions...</div>
    </div>
  );

  const chartData = previsions ? [
    ...previsions.donnees_reelles.map(d => ({
      mois: `M${d.mois}`,
      absenteisme_reel: d.taux_absenteisme,
      turnover_reel: d.taux_turnover,
    })),
    ...previsions.previsions.map(d => ({
      mois: `M${d.mois}`,
      absenteisme_prevu: d.taux_absenteisme,
      turnover_prevu: d.taux_turnover,
    })),
  ] : [];

  return (
    <div style={styles.container}>

      {/* ── BOUTON ETL PREMIUM ── */}
      <div style={styles.etlBox}>
        <div style={styles.etlLeft}>
          <div style={styles.etlIcon}>🔄</div>
          <div>
            <h3 style={styles.etlTitle}>Mettre à jour les prévisions</h3>
            <p style={styles.etlDesc}>
              Relancez le pipeline ETL complet pour recalculer les prévisions
              avec le modèle de régression linéaire sklearn sur 6 mois.
            </p>
            {message && (
              <div style={message.includes('✅') ? styles.successMsg : styles.errorMsg}>
                {message}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={lancerETL}
          disabled={running}
          style={running ? styles.btnDisabled : styles.btnETL}
        >
          {running ? '⏳ Calcul en cours...' : '🚀 Lancer les prévisions'}
        </button>
      </div>

      {/* ── SCORE R² ── */}
      {previsions && (
        <div style={styles.scoreBox}>
          <div style={styles.scoreCard}>
            <div style={styles.scoreIconBox}>📐</div>
            <div>
              <div style={styles.scoreValue}>R² = {previsions.score_r2}</div>
              <div style={styles.scoreLabel}>Score du modèle sklearn</div>
              <div style={{
                ...styles.scoreBadge,
                backgroundColor: previsions.score_r2 > 0.7 ? '#f0fff4' : previsions.score_r2 > 0.4 ? '#fefce8' : '#fff5f5',
                color: previsions.score_r2 > 0.7 ? '#276749' : previsions.score_r2 > 0.4 ? '#92400e' : '#c53030',
              }}>
                {previsions.score_r2 > 0.7 ? '🟢 Modèle fiable' :
                 previsions.score_r2 > 0.4 ? '🟡 Modèle acceptable' :
                 '🔴 Données insuffisantes'}
              </div>
            </div>
          </div>
          <div style={styles.scoreCard}>
            <div style={styles.scoreIconBox}>📊</div>
            <div>
              <div style={styles.scoreValue}>{previsions.donnees_reelles?.length} mois</div>
              <div style={styles.scoreLabel}>Données historiques utilisées</div>
              <div style={{ ...styles.scoreBadge, backgroundColor: '#ede9fe', color: '#5b21b6' }}>
                Régression linéaire
              </div>
            </div>
          </div>
          <div style={styles.scoreCard}>
            <div style={styles.scoreIconBox}>🔮</div>
            <div>
              <div style={styles.scoreValue}>{previsions.previsions?.length} mois</div>
              <div style={styles.scoreLabel}>Mois de prévisions générés</div>
              <div style={{ ...styles.scoreBadge, backgroundColor: '#fef3c7', color: '#92400e' }}>
                Horizon prévisionnel
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── GRAPHIQUE ABSENTÉISME ── */}
      {previsions && (
        <div style={styles.chartBox}>
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>🏥 Prévision du Taux d'Absentéisme</h3>
              <p style={styles.chartSubtitle}>Données réelles vs prévisions sklearn</p>
            </div>
            <div style={styles.legendBox}>
              <span style={styles.legendReal}>━ Données réelles</span>
              <span style={styles.legendPrev}>╌ Prévisions</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <defs>
                <linearGradient id="gradReal" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', border: 'none' }}
              />
              <Legend />
              <ReferenceLine
                x={`M${previsions.donnees_reelles?.length}`}
                stroke="#cbd5e0" strokeDasharray="5 5"
                label={{ value: "Aujourd'hui", fill: '#718096', fontSize: 11 }}
              />
              <Line
                type="monotone" dataKey="absenteisme_reel"
                stroke="#667eea" strokeWidth={3}
                name="Absentéisme Réel"
                dot={{ r: 5, fill: '#667eea' }}
                connectNulls
              />
              <Line
                type="monotone" dataKey="absenteisme_prevu"
                stroke="#f093fb" strokeWidth={3}
                strokeDasharray="8 4"
                name="Absentéisme Prévu"
                dot={{ r: 5, fill: '#f093fb' }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── GRAPHIQUE TURNOVER ── */}
      {previsions && (
        <div style={styles.chartBox}>
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>📉 Prévision du Taux de Turnover</h3>
              <p style={styles.chartSubtitle}>Évolution et projection sur 6 mois</p>
            </div>
            <div style={styles.legendBox}>
              <span style={{ ...styles.legendReal, color: '#e11d48' }}>━ Données réelles</span>
              <span style={{ ...styles.legendPrev, color: '#f59e0b' }}>╌ Prévisions</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', border: 'none' }}
              />
              <Legend />
              <ReferenceLine
                x={`M${previsions.donnees_reelles?.length}`}
                stroke="#cbd5e0" strokeDasharray="5 5"
                label={{ value: "Aujourd'hui", fill: '#718096', fontSize: 11 }}
              />
              <Line
                type="monotone" dataKey="turnover_reel"
                stroke="#e11d48" strokeWidth={3}
                name="Turnover Réel"
                dot={{ r: 5, fill: '#e11d48' }}
                connectNulls
              />
              <Line
                type="monotone" dataKey="turnover_prevu"
                stroke="#f59e0b" strokeWidth={3}
                strokeDasharray="8 4"
                name="Turnover Prévu"
                dot={{ r: 5, fill: '#f59e0b' }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── TABLEAU COMPARATIF ── */}
      {previsions && (
        <div style={styles.tableBox}>
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>📋 Tableau Comparatif Réel vs Prévu</h3>
              <p style={styles.chartSubtitle}>Détail mois par mois</p>
            </div>
          </div>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Mois</th>
                <th style={styles.th}>Absentéisme Réel</th>
                <th style={styles.th}>Absentéisme Prévu</th>
                <th style={styles.th}>Turnover Réel</th>
                <th style={styles.th}>Turnover Prévu</th>
                <th style={styles.th}>Type</th>
              </tr>
            </thead>
            <tbody>
              {previsions.comparatif?.map((row, i) => (
                <tr key={i} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={styles.td}><strong>Mois {row.mois}</strong></td>
                  <td style={styles.td}>{row.absenteisme_reel ?? '—'}</td>
                  <td style={styles.td}>{row.absenteisme_prevu ?? '—'}</td>
                  <td style={styles.td}>{row.turnover_reel ?? '—'}</td>
                  <td style={styles.td}>{row.turnover_prevu ?? '—'}</td>
                  <td style={styles.td}>
                    <span style={row.absenteisme_reel !== null ? styles.badgeReel : styles.badgePrev}>
                      {row.absenteisme_reel !== null ? '📊 Réel' : '🔮 Prévu'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

const styles = {
  container: { padding: '0 0 28px' },
  loading: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: 60, gap: 16,
    color: '#718096', fontSize: 16,
  },
  loadingSpinner: { fontSize: 48 },

  // ETL BOX
  etlBox: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between',
    background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    padding: '28px 32px', borderRadius: 16,
    boxShadow: '0 8px 32px rgba(102,126,234,0.3)',
    marginBottom: 24, gap: 24,
    border: '1px solid rgba(102,126,234,0.3)',
  },
  etlLeft: { display: 'flex', alignItems: 'center', gap: 20, flex: 1 },
  etlIcon: {
    fontSize: 36, width: 68, height: 68,
    borderRadius: 16,
    background: 'linear-gradient(135deg, rgba(102,126,234,0.3), rgba(118,75,162,0.3))',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, border: '1px solid rgba(102,126,234,0.3)',
  },
  etlTitle: { fontSize: 17, fontWeight: 700, color: 'white', margin: '0 0 6px' },
  etlDesc: { fontSize: 13, color: 'rgba(255,255,255,0.55)', margin: 0, lineHeight: 1.5 },
  successMsg: {
    marginTop: 10, padding: '8px 14px',
    backgroundColor: 'rgba(16,185,129,0.15)',
    color: '#6ee7b7', borderRadius: 8, fontSize: 13,
    border: '1px solid rgba(16,185,129,0.3)',
  },
  errorMsg: {
    marginTop: 10, padding: '8px 14px',
    backgroundColor: 'rgba(225,29,72,0.15)',
    color: '#fca5a5', borderRadius: 8, fontSize: 13,
    border: '1px solid rgba(225,29,72,0.3)',
  },
  btnETL: {
    padding: '16px 32px', minWidth: 220,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white', border: 'none', borderRadius: 12,
    fontSize: 15, fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 4px 20px rgba(102,126,234,0.6)',
    whiteSpace: 'nowrap', flexShrink: 0,
    letterSpacing: 0.3,
  },
  btnDisabled: {
    padding: '16px 32px', minWidth: 220,
    backgroundColor: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.3)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12, fontSize: 15,
    cursor: 'not-allowed', whiteSpace: 'nowrap', flexShrink: 0,
  },

  // SCORE
  scoreBox: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 },
  scoreCard: {
    backgroundColor: 'white', padding: '20px', borderRadius: 14,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    display: 'flex', alignItems: 'flex-start', gap: 16,
  },
  scoreIconBox: {
    fontSize: 28, width: 52, height: 52, borderRadius: 12,
    backgroundColor: '#f0f2f5', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  scoreValue: { fontSize: 22, fontWeight: 800, color: '#1a202c', marginBottom: 4 },
  scoreLabel: { fontSize: 12, color: '#a0aec0', marginBottom: 8 },
  scoreBadge: { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },

  // CHARTS
  chartBox: {
    backgroundColor: 'white', padding: '24px', borderRadius: 14,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 24,
  },
  chartHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 20,
  },
  chartTitle: { fontSize: 15, fontWeight: 700, color: '#1a202c', margin: '0 0 4px' },
  chartSubtitle: { fontSize: 12, color: '#a0aec0', margin: 0 },
  legendBox: { display: 'flex', gap: 16, fontSize: 12, fontWeight: 600 },
  legendReal: { color: '#667eea' },
  legendPrev: { color: '#f093fb' },

  // TABLE
  tableBox: {
    backgroundColor: 'white', padding: '24px', borderRadius: 14,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #667eea, #764ba2)' },
  th: { padding: '13px 16px', color: 'white', textAlign: 'left', fontSize: 13, fontWeight: 600 },
  trEven: { backgroundColor: '#fafafa' },
  trOdd: { backgroundColor: 'white' },
  td: { padding: '12px 16px', fontSize: 13, color: '#4a5568', borderBottom: '1px solid #f0f0f0' },
  badgeReel: {
    padding: '3px 10px', borderRadius: 20,
    backgroundColor: '#ede9fe', color: '#5b21b6',
    fontSize: 12, fontWeight: 600,
  },
  badgePrev: {
    padding: '3px 10px', borderRadius: 20,
    backgroundColor: '#fef3c7', color: '#92400e',
    fontSize: 12, fontWeight: 600,
  },
};

export default Previsions;