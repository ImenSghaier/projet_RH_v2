import React, { useEffect, useState } from 'react';
import API from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#f59e0b'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ backgroundColor: 'white', padding: '12px 16px', borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0' }}>
        <p style={{ fontWeight: 700, color: '#1a202c', marginBottom: 6, fontSize: 13 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize: 12, margin: '2px 0' }}>
            {p.name}: <strong>{p.value?.toLocaleString()}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function Employes() {
  const [employes, setEmployes] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('Tous');
  const [filterGenre, setFilterGenre] = useState('Tous');
  const [filterAnciennete, setFilterAnciennete] = useState('Tous');
  const [filterStatut, setFilterStatut] = useState('Tous');
  const [departements, setDepartements] = useState([]);
  const [activeTab, setActiveTab] = useState('liste');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get('/kpi/employes-liste');
        setEmployes(res.data);
        setFiltered(res.data);
        const depts = [...new Set(res.data.map(e => e.departement))];
        setDepartements(depts);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    let result = employes;
    if (search) {
      result = result.filter(e =>
        e.departement?.toLowerCase().includes(search.toLowerCase()) ||
        e.poste?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filterDept !== 'Tous') result = result.filter(e => e.departement === filterDept);
    if (filterGenre !== 'Tous') result = result.filter(e => e.genre === filterGenre);
    if (filterStatut !== 'Tous') result = result.filter(e => filterStatut === 'Actif' ? e.turnover === 0 : e.turnover === 1);
    if (filterAnciennete !== 'Tous') {
      result = result.filter(e => {
        if (filterAnciennete === '0-2') return e.anciennete <= 2;
        if (filterAnciennete === '3-5') return e.anciennete >= 3 && e.anciennete <= 5;
        if (filterAnciennete === '6-10') return e.anciennete >= 6 && e.anciennete <= 10;
        if (filterAnciennete === '10+') return e.anciennete > 10;
        return true;
      });
    }
    setFiltered(result);
  }, [search, filterDept, filterGenre, filterAnciennete, filterStatut, employes]);

  const deptData = departements.map(d => ({
    name: d,
    total: employes.filter(e => e.departement === d).length,
    actifs: employes.filter(e => e.departement === d && e.turnover === 0).length,
    partis: employes.filter(e => e.departement === d && e.turnover === 1).length,
  }));

  const ancienneteData = [
    { name: '0-2 ans', value: employes.filter(e => e.anciennete <= 2).length },
    { name: '3-5 ans', value: employes.filter(e => e.anciennete >= 3 && e.anciennete <= 5).length },
    { name: '6-10 ans', value: employes.filter(e => e.anciennete >= 6 && e.anciennete <= 10).length },
    { name: '10+ ans', value: employes.filter(e => e.anciennete > 10).length },
  ];

  const genreData = [
    { name: 'Hommes', value: employes.filter(e => e.genre === 'Male').length },
    { name: 'Femmes', value: employes.filter(e => e.genre === 'Female').length },
  ];

  const satisfactionData = [1, 2, 3, 4].map(s => ({
    satisfaction: `Niveau ${s}`,
    count: employes.filter(e => e.satisfaction === s).length,
    salaire: Math.round(
      employes.filter(e => e.satisfaction === s).reduce((a, b) => a + b.salaire, 0) /
      (employes.filter(e => e.satisfaction === s).length || 1)
    ),
  }));

  const actifs = employes.filter(e => e.turnover === 0).length;
  const partis = employes.filter(e => e.turnover === 1).length;
  const salaireTotal = employes.reduce((a, b) => a + (b.salaire || 0), 0);
  const salaireMoyen = Math.round(salaireTotal / (employes.length || 1));

  if (loading) return (
    <div style={styles.loading}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
      <div style={{ fontSize: 16, color: '#718096' }}>Chargement des employés...</div>
    </div>
  );

  return (
    <div style={styles.container}>

      {/* ── KPI CARDS ── */}
      <div style={styles.kpiRow}>
        <div style={{ ...styles.kpiCard, borderTop: '4px solid #667eea' }}>
          <div style={{ ...styles.kpiIcon, backgroundColor: '#ede9fe' }}>👥</div>
          <div style={styles.kpiValue}>{employes.length}</div>
          <div style={styles.kpiLabel}>Total Employés</div>
        </div>
        <div style={{ ...styles.kpiCard, borderTop: '4px solid #10b981' }}>
          <div style={{ ...styles.kpiIcon, backgroundColor: '#d1fae5' }}>✅</div>
          <div style={styles.kpiValue}>{actifs}</div>
          <div style={styles.kpiLabel}>Employés Actifs</div>
        </div>
        <div style={{ ...styles.kpiCard, borderTop: '4px solid #e11d48' }}>
          <div style={{ ...styles.kpiIcon, backgroundColor: '#fee2e2' }}>🚪</div>
          <div style={styles.kpiValue}>{partis}</div>
          <div style={styles.kpiLabel}>Employés Partis</div>
        </div>
        <div style={{ ...styles.kpiCard, borderTop: '4px solid #4facfe' }}>
          <div style={{ ...styles.kpiIcon, backgroundColor: '#dbeafe' }}>👨</div>
          <div style={styles.kpiValue}>{employes.filter(e => e.genre === 'Male').length}</div>
          <div style={styles.kpiLabel}>Hommes</div>
        </div>
        <div style={{ ...styles.kpiCard, borderTop: '4px solid #f093fb' }}>
          <div style={{ ...styles.kpiIcon, backgroundColor: '#fae8ff' }}>👩</div>
          <div style={styles.kpiValue}>{employes.filter(e => e.genre === 'Female').length}</div>
          <div style={styles.kpiLabel}>Femmes</div>
        </div>
        <div style={{ ...styles.kpiCard, borderTop: '4px solid #10b981' }}>
          <div style={{ ...styles.kpiIcon, backgroundColor: '#d1fae5' }}>💰</div>
          <div style={styles.kpiValue}>${salaireMoyen?.toLocaleString()}</div>
          <div style={styles.kpiLabel}>Salaire Moyen</div>
        </div>
      </div>

      {/* ── TABS ── */}
      <div style={styles.tabs}>
        {[
          { id: 'liste',    icon: '📋', label: 'Liste & Filtres' },
          { id: 'rapports', icon: '📊', label: 'Rapports & Graphiques' },
        ].map(t => (
          <button key={t.id}
            style={activeTab === t.id ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab(t.id)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB LISTE ── */}
      {activeTab === 'liste' && (
        <div>
          {/* FILTRES */}
          <div style={styles.filtersBox}>
            <div style={styles.filterRow}>
              <div style={styles.searchWrapper}>
                <span style={styles.searchIcon}>🔍</span>
                <input
                  type="text"
                  placeholder="Rechercher par département ou poste..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={styles.searchInput}
                />
              </div>
              <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={styles.select}>
                <option value="Tous">🏢 Tous les départements</option>
                {departements.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={filterGenre} onChange={e => setFilterGenre(e.target.value)} style={styles.select}>
                <option value="Tous">👥 Tous les genres</option>
                <option value="Male">👨 Hommes</option>
                <option value="Female">👩 Femmes</option>
              </select>
              <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} style={styles.select}>
                <option value="Tous">📌 Tous les statuts</option>
                <option value="Actif">✅ Actifs</option>
                <option value="Parti">🚪 Partis</option>
              </select>
              <select value={filterAnciennete} onChange={e => setFilterAnciennete(e.target.value)} style={styles.select}>
                <option value="Tous">📅 Toute ancienneté</option>
                <option value="0-2">0-2 ans</option>
                <option value="3-5">3-5 ans</option>
                <option value="6-10">6-10 ans</option>
                <option value="10+">10+ ans</option>
              </select>
              <button
                onClick={() => {
                  setSearch('');
                  setFilterDept('Tous');
                  setFilterGenre('Tous');
                  setFilterAnciennete('Tous');
                  setFilterStatut('Tous');
                }}
                style={styles.resetBtn}
              >
                🔄 Réinitialiser
              </button>
            </div>
            <div style={styles.resultsInfo}>
              <span style={styles.resultsBadge}>{filtered.length} employé(s) trouvé(s)</span>
              {filtered.length !== employes.length && (
                <span style={styles.filterActive}>Filtre actif</span>
              )}
            </div>
          </div>

          {/* TABLEAU */}
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>🏢 Département</th>
                  <th style={styles.th}>💼 Poste</th>
                  <th style={styles.th}>👤 Genre</th>
                  <th style={styles.th}>🎂 Âge</th>
                  <th style={styles.th}>📅 Ancienneté</th>
                  <th style={styles.th}>💰 Salaire</th>
                  <th style={styles.th}>😊 Satisfaction</th>
                  <th style={styles.th}>📌 Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map((e, i) => (
                  <tr
                    key={i}
                    style={{ ...(i % 2 === 0 ? styles.trEven : styles.trOdd), cursor: 'pointer' }}
                    onMouseEnter={ev => ev.currentTarget.style.backgroundColor = '#f0f4ff'}
                    onMouseLeave={ev => ev.currentTarget.style.backgroundColor = i % 2 === 0 ? '#fafafa' : 'white'}
                  >
                    <td style={styles.td}>
                      <span style={styles.rowNum}>{i + 1}</span>
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.deptBadge,
                        backgroundColor: COLORS[departements.indexOf(e.departement) % COLORS.length] + '20',
                        color: COLORS[departements.indexOf(e.departement) % COLORS.length],
                      }}>
                        {e.departement}
                      </span>
                    </td>
                    <td style={styles.td}>{e.poste}</td>
                    <td style={styles.td}>
                      <span style={e.genre === 'Male' ? styles.genreMale : styles.genreFemale}>
                        {e.genre === 'Male' ? '👨 Homme' : '👩 Femme'}
                      </span>
                    </td>
                    <td style={styles.td}>{e.age} ans</td>
                    <td style={styles.td}>
                      <div style={styles.ancienneteBar}>
                        <div style={{ ...styles.ancienneteFill, width: `${Math.min(e.anciennete * 5, 100)}%` }} />
                        <span style={styles.ancienneteText}>{e.anciennete} ans</span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <strong style={{ color: '#10b981' }}>${e.salaire?.toLocaleString()}</strong>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.starsRow}>
                        {[1, 2, 3, 4].map(s => (
                          <span key={s} style={{ color: s <= e.satisfaction ? '#f59e0b' : '#e2e8f0', fontSize: 14 }}>★</span>
                        ))}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={e.turnover === 0 ? styles.badgeActif : styles.badgeParti}>
                        {e.turnover === 0 ? '🟢 Actif' : '🔴 Parti'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 50 && (
              <div style={styles.moreInfo}>
                📄 Affichage des 50 premiers sur {filtered.length} résultats
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB RAPPORTS ── */}
      {activeTab === 'rapports' && (
        <div>

          {/* LIGNE 1 */}
          <div style={styles.chartsRow}>
            <div style={styles.chartBox}>
              <div style={styles.chartHeader}>
                <div>
                  <h3 style={styles.chartTitle}>🏢 Effectif par Département</h3>
                  <p style={styles.chartSub}>Actifs vs Partis</p>
                </div>
                <span style={styles.chartBadge}>{departements.length} départements</span>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={deptData} barSize={30}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="actifs" fill="#10b981" name="✅ Actifs" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="partis" fill="#e11d48" name="🚪 Partis" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={styles.chartBox}>
              <div style={styles.chartHeader}>
                <div>
                  <h3 style={styles.chartTitle}>👥 Répartition par Genre</h3>
                  <p style={styles.chartSub}>Distribution hommes / femmes</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={genreData}
                    cx="50%" cy="50%"
                    outerRadius={90} innerRadius={45}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    <Cell fill="#4facfe" />
                    <Cell fill="#f093fb" />
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* LIGNE 2 */}
          <div style={styles.chartsRow}>
            <div style={styles.chartBox}>
              <div style={styles.chartHeader}>
                <div>
                  <h3 style={styles.chartTitle}>📅 Répartition par Ancienneté</h3>
                  <p style={styles.chartSub}>Nombre d'années dans l'entreprise</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={ancienneteData} barSize={45}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Employés" radius={[6, 6, 0, 0]}>
                    {ancienneteData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={styles.chartBox}>
              <div style={styles.chartHeader}>
                <div>
                  <h3 style={styles.chartTitle}>😊 Satisfaction & Salaire</h3>
                  <p style={styles.chartSub}>Corrélation satisfaction / rémunération</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={satisfactionData} barSize={35}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="satisfaction" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" fill="#667eea" name="👥 Employés" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="salaire" fill="#f59e0b" name="💰 Salaire Moy $" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RÉSUMÉ PAR DÉPARTEMENT */}
          <div style={styles.summaryBox}>
            <div style={styles.chartHeader}>
              <div>
                <h3 style={styles.chartTitle}>📊 Rapport Complet par Département</h3>
                <p style={styles.chartSub}>Vue synthétique de tous les indicateurs RH</p>
              </div>
            </div>
            <div style={styles.deptCards}>
              {deptData.map((d, i) => (
                <div key={i} style={{ ...styles.deptCard, borderLeft: `4px solid ${COLORS[i % COLORS.length]}` }}>
                  <div style={styles.deptCardHeader}>
                    <span style={{ fontSize: 20 }}>🏢</span>
                    <strong style={{ color: '#1a202c', fontSize: 14 }}>{d.name}</strong>
                  </div>
                  <div style={styles.deptCardStats}>
                    <div style={styles.deptStat}>
                      <span style={styles.deptStatVal}>{d.total}</span>
                      <span style={styles.deptStatLabel}>Total</span>
                    </div>
                    <div style={styles.deptStat}>
                      <span style={{ ...styles.deptStatVal, color: '#10b981' }}>{d.actifs}</span>
                      <span style={styles.deptStatLabel}>Actifs</span>
                    </div>
                    <div style={styles.deptStat}>
                      <span style={{ ...styles.deptStatVal, color: '#e11d48' }}>{d.partis}</span>
                      <span style={styles.deptStatLabel}>Partis</span>
                    </div>
                    <div style={styles.deptStat}>
                      <span style={{ ...styles.deptStatVal, color: '#f59e0b' }}>{Math.round(d.partis / d.total * 100)}%</span>
                      <span style={styles.deptStatLabel}>Turnover</span>
                    </div>
                  </div>
                  <div style={styles.progressBar}>
                    <div style={{
                      ...styles.progressFill,
                      width: `${Math.round(d.actifs / d.total * 100)}%`,
                      backgroundColor: COLORS[i % COLORS.length],
                    }} />
                  </div>
                  <div style={styles.progressLabel}>{Math.round(d.actifs / d.total * 100)}% actifs</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '0 0 28px' },
  loading: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60 },

  // KPI
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12, marginBottom: 24 },
  kpiCard: { backgroundColor: 'white', padding: '16px', borderRadius: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.06)', textAlign: 'center' },
  kpiIcon: { width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontSize: 18 },
  kpiValue: { fontSize: 22, fontWeight: 800, color: '#1a202c' },
  kpiLabel: { fontSize: 11, color: '#a0aec0', marginTop: 2 },

  // TABS
  tabs: { display: 'flex', gap: 4, marginBottom: 20, backgroundColor: 'white', padding: 6, borderRadius: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.06)', width: 'fit-content' },
  tab: { padding: '10px 20px', borderRadius: 8, border: 'none', backgroundColor: 'transparent', color: '#718096', cursor: 'pointer', fontSize: 13, fontWeight: 500 },
  tabActive: { padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 700, boxShadow: '0 4px 12px rgba(102,126,234,0.4)' },

  // FILTERS
  filtersBox: { backgroundColor: 'white', padding: '20px', borderRadius: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: 20 },
  filterRow: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 },
  searchWrapper: { flex: 2, position: 'relative', minWidth: 200 },
  searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14 },
  searchInput: { width: '100%', padding: '10px 14px 10px 36px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, boxSizing: 'border-box', backgroundColor: '#f7f8fc' },
  select: { flex: 1, padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 12, backgroundColor: '#f7f8fc', minWidth: 130 },
  resetBtn: { padding: '10px 16px', borderRadius: 8, border: 'none', backgroundColor: '#fee2e2', color: '#c53030', cursor: 'pointer', fontSize: 12, fontWeight: 600 },
  resultsInfo: { display: 'flex', alignItems: 'center', gap: 10 },
  resultsBadge: { fontSize: 12, fontWeight: 700, color: '#667eea', backgroundColor: '#ede9fe', padding: '4px 12px', borderRadius: 20 },
  filterActive: { fontSize: 11, color: '#f59e0b', backgroundColor: '#fffbeb', padding: '3px 10px', borderRadius: 20, fontWeight: 600 },

  // TABLE
  tableWrapper: { backgroundColor: 'white', borderRadius: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.06)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #667eea, #764ba2)' },
  th: { padding: '13px 16px', color: 'white', textAlign: 'left', fontSize: 12, fontWeight: 600 },
  trEven: { backgroundColor: '#fafafa' },
  trOdd: { backgroundColor: 'white' },
  td: { padding: '11px 16px', fontSize: 12, color: '#4a5568', borderBottom: '1px solid #f0f0f0' },
  rowNum: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '50%', backgroundColor: '#ede9fe', color: '#667eea', fontSize: 11, fontWeight: 700 },
  deptBadge: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  genreMale: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, backgroundColor: '#dbeafe', color: '#1d4ed8' },
  genreFemale: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, backgroundColor: '#fae8ff', color: '#9333ea' },
  ancienneteBar: { position: 'relative', display: 'flex', alignItems: 'center', gap: 8 },
  ancienneteFill: { height: 6, borderRadius: 3, backgroundColor: '#667eea', minWidth: 4 },
  ancienneteText: { fontSize: 11, color: '#718096', whiteSpace: 'nowrap' },
  starsRow: { display: 'flex', gap: 1 },
  badgeActif: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, backgroundColor: '#d1fae5', color: '#065f46' },
  badgeParti: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, backgroundColor: '#fee2e2', color: '#991b1b' },
  moreInfo: { padding: '14px 20px', textAlign: 'center', fontSize: 12, color: '#718096', backgroundColor: '#f7f8fc', borderTop: '1px solid #f0f0f0' },

  // CHARTS
  chartsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 },
  chartBox: { backgroundColor: 'white', padding: '20px', borderRadius: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.06)' },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  chartTitle: { fontSize: 14, fontWeight: 700, color: '#1a202c', margin: 0 },
  chartSub: { fontSize: 11, color: '#a0aec0', margin: '3px 0 0' },
  chartBadge: { fontSize: 11, padding: '3px 10px', borderRadius: 20, backgroundColor: '#ede9fe', color: '#5b21b6', fontWeight: 600 },

  // SUMMARY
  summaryBox: { backgroundColor: 'white', padding: '20px', borderRadius: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.06)' },
  deptCards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginTop: 16 },
  deptCard: { backgroundColor: '#f7f8fc', padding: '16px', borderRadius: 10 },
  deptCardHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 },
  deptCardStats: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, marginBottom: 10 },
  deptStat: { textAlign: 'center' },
  deptStatVal: { display: 'block', fontSize: 16, fontWeight: 800, color: '#1a202c' },
  deptStatLabel: { display: 'block', fontSize: 10, color: '#a0aec0', marginTop: 2 },
  progressBar: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, transition: 'width 0.5s ease' },
  progressLabel: { fontSize: 11, color: '#718096', marginTop: 4, textAlign: 'right' },
};

export default Employes;