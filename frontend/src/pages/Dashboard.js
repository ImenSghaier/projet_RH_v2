import React, { useEffect, useState } from 'react';
import API from '../services/api';
import logo from '../stou.png';
import Employes from './Employes';
import Previsions from './Previsions';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ backgroundColor: 'white', padding: '12px 16px', borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0' }}>
        <p style={{ fontWeight: 700, color: '#1a202c', marginBottom: 6, fontSize: 13 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize: 12, margin: '2px 0' }}>
            {p.name}: <strong>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('accueil');
  const [summary, setSummary] = useState(null);
  const [departement, setDepartement] = useState([]);
  const [trimestre, setTrimestre] = useState([]);
  const [employe, setEmploye] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const email = localStorage.getItem('email');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s, d, t, e, p] = await Promise.all([
          API.get('/kpi/summary'),
          API.get('/kpi/departement'),
          API.get('/kpi/trimestre'),
          API.get('/kpi/employe'),
          API.get('/kpi/performance'),
        ]);
        setSummary(s.data);
        setDepartement(d.data);
        setTrimestre(t.data);
        setEmploye(e.data);
        setPerformance(p.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const menuItems = [
    { id: 'accueil',        icon: '🏠', label: 'Accueil',         color: '#667eea' },
    { id: 'kpi',            icon: '📊', label: 'KPIs Globaux',    color: '#10b981' },
    { id: 'departements',   icon: '🏢', label: 'Départements',    color: '#f59e0b' },
    { id: 'employes',       icon: '👥', label: 'Employés',        color: '#4facfe' },
    { id: 'employes-liste', icon: '📋', label: 'Liste Employés',  color: '#f093fb' },
    { id: 'performance',    icon: '⭐', label: 'Performance',     color: '#fbbf24' },
    { id: 'evolution',      icon: '📈', label: 'Évolution',       color: '#34d399' },
    { id: 'previsions',     icon: '🔮', label: 'Prévisions ML',   color: '#a78bfa' },
  ];

  if (loading) return (
    <div style={styles.loadingPage}>
      <img src={logo} alt="Aptorh" style={{ width: 140, marginBottom: 30 }} />
      <div style={styles.loadingText}>Chargement des données...</div>
      <div style={styles.loadingBar}>
        <div style={styles.loadingFill} />
      </div>
      <p style={{ color: '#718096', fontSize: 13, marginTop: 16 }}>IBM HR Analytics — 1470 employés</p>
    </div>
  );

  const KpiCard = ({ icon, value, label, color, trend }) => (
    <div style={{ ...styles.card, borderTop: `4px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ ...styles.cardIconBox, backgroundColor: `${color}20` }}>
          <span style={{ fontSize: 22 }}>{icon}</span>
        </div>
        {trend && (
          <span style={{
            fontSize: 11,
            color: trend > 0 ? '#e11d48' : '#10b981',
            fontWeight: 700,
            backgroundColor: trend > 0 ? '#fff0f0' : '#f0fff4',
            padding: '3px 8px',
            borderRadius: 20,
          }}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div style={styles.cardValue}>{value}</div>
      <div style={styles.cardLabel}>{label}</div>
    </div>
  );

  return (
    <div style={styles.layout}>

      {/* ── SIDEBAR ── */}
      <div style={{ ...styles.sidebar, width: sidebarCollapsed ? 70 : 250 }}>
        <div style={styles.sidebarLogo}>
          {!sidebarCollapsed && <img src={logo} alt="Aptorh" style={styles.sidebarLogoImg} />}
          {sidebarCollapsed && <span style={{ fontSize: 28 }}>📊</span>}
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} style={styles.collapseBtn}>
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        {!sidebarCollapsed && (
          <div style={styles.sidebarSection}>MENU PRINCIPAL</div>
        )}

        <nav style={styles.nav}>
          {menuItems.map(item => (
            <button
              key={item.id}
              style={activePage === item.id ? { ...styles.navItemActive, '--active-color': item.color } : styles.navItem}
              onClick={() => setActivePage(item.id)}
              title={sidebarCollapsed ? item.label : ''}
            >
              <span style={{ fontSize: 18, minWidth: 22, textAlign: 'center' }}>{item.icon}</span>
              {!sidebarCollapsed && (
                <>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {activePage === item.id && (
                    <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'white' }} />
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {!sidebarCollapsed && (
          <div style={styles.sidebarFooter}>
            <div style={styles.userCard}>
              <div style={styles.userAvatar}>
                {email?.charAt(0).toUpperCase()}
              </div>
              <div style={styles.userDetails}>
                <div style={styles.userName}>{email}</div>
                <div style={styles.userRole}>🔐 Administrateur</div>
              </div>
            </div>
            <button onClick={onLogout} style={styles.logoutBtn}>
              🚪 Déconnexion
            </button>
          </div>
        )}
      </div>

      {/* ── CONTENU PRINCIPAL ── */}
      <div style={styles.main}>

        {/* HEADER */}
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ ...styles.headerIconBox, backgroundColor: `${menuItems.find(m => m.id === activePage)?.color}20` }}>
              <span style={{ fontSize: 22 }}>{menuItems.find(m => m.id === activePage)?.icon}</span>
            </div>
            <div>
              <h1 style={styles.pageTitle}>{menuItems.find(m => m.id === activePage)?.label}</h1>
              <p style={styles.pageSubtitle}>IBM HR Analytics — 1470 employés • Aptorh Dashboard</p>
            </div>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.headerBadge}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block', marginRight: 6 }} />
              Système en ligne
            </div>
            <div style={styles.headerDate}>
              📅 {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        <div style={styles.content}>

          {/* ── PAGE ACCUEIL ── */}
          {activePage === 'accueil' && summary && (
            <div>
              <div style={styles.cards}>
                <KpiCard icon="👥" value={summary.effectif_total} label="Effectif Total" color="#667eea" />
                <KpiCard icon="📉" value={`${summary.taux_turnover}%`} label="Taux de Turnover" color="#e11d48" trend={2.3} />
                <KpiCard icon="🏥" value={summary.taux_absenteisme} label="Taux d'Absentéisme" color="#f59e0b" />
                <KpiCard icon="💰" value={`$${summary.salaire_moyen?.toLocaleString()}`} label="Salaire Moyen" color="#10b981" trend={-1.2} />
              </div>

              <div style={styles.chartsRow}>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>📊 Turnover par Département</h3>
                    <span style={styles.chartBadge}>Temps réel</span>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={departement} barSize={40}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="departement" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar dataKey="taux_turnover" fill="url(#grad1)" name="Turnover %" radius={[6, 6, 0, 0]} />
                      <defs>
                        <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#667eea" />
                          <stop offset="100%" stopColor="#764ba2" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>📈 Évolution Trimestrielle</h3>
                    <span style={styles.chartBadge}>2024</span>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={trimestre}>
                      <defs>
                        <linearGradient id="colorTurnover" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#667eea" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorAbs" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#e11d48" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="trimestre" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Area type="monotone" dataKey="taux_turnover" stroke="#667eea" strokeWidth={2} fill="url(#colorTurnover)" name="Turnover %" />
                      <Area type="monotone" dataKey="taux_absenteisme" stroke="#e11d48" strokeWidth={2} fill="url(#colorAbs)" name="Absentéisme" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* RÉSUMÉ RAPIDE */}
              <div style={styles.summaryBox}>
                <h3 style={styles.chartTitle}>📌 Résumé Exécutif</h3>
                <div style={styles.summaryGrid}>
                  <div style={styles.summaryItem}>
                    <span style={styles.summaryIcon}>💼</span>
                    <div>
                      <div style={styles.summaryValue}>{departement.length} départements</div>
                      <div style={styles.summaryLabel}>analysés</div>
                    </div>
                  </div>
                  <div style={styles.summaryItem}>
                    <span style={styles.summaryIcon}>💰</span>
                    <div>
                      <div style={styles.summaryValue}>${summary.cout_total?.toLocaleString()}</div>
                      <div style={styles.summaryLabel}>coût salarial total</div>
                    </div>
                  </div>
                  <div style={styles.summaryItem}>
                    <span style={styles.summaryIcon}>📅</span>
                    <div>
                      <div style={styles.summaryValue}>{trimestre.length} trimestres</div>
                      <div style={styles.summaryLabel}>de données</div>
                    </div>
                  </div>
                  <div style={styles.summaryItem}>
                    <span style={styles.summaryIcon}>🔮</span>
                    <div>
                      <div style={styles.summaryValue}>6 mois</div>
                      <div style={styles.summaryLabel}>de prévisions ML</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── PAGE KPIs ── */}
          {activePage === 'kpi' && summary && (
            <div>
              <div style={styles.cards}>
                <KpiCard icon="👥" value={summary.effectif_total} label="Effectif Total" color="#667eea" />
                <KpiCard icon="📉" value={`${summary.taux_turnover}%`} label="Taux de Turnover" color="#e11d48" />
                <KpiCard icon="🏥" value={summary.taux_absenteisme} label="Taux d'Absentéisme" color="#f59e0b" />
                <KpiCard icon="💰" value={`$${summary.salaire_moyen?.toLocaleString()}`} label="Salaire Moyen" color="#10b981" />
              </div>
              <div style={styles.chartBox}>
                <div style={styles.chartHeader}>
                  <h3 style={styles.chartTitle}>💰 Coût & Salaire par Département</h3>
                  <span style={styles.chartBadge}>Total : ${summary.cout_total?.toLocaleString()}</span>
                </div>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={departement} barSize={35}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="departement" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="cout_salarial" fill="#10b981" name="Coût Salarial $" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="salaire_moyen" fill="#667eea" name="Salaire Moyen $" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── PAGE DÉPARTEMENTS ── */}
          {activePage === 'departements' && (
            <div>
              <div style={styles.chartsRow}>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>🏢 Effectif par Département</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={departement} dataKey="effectif" nameKey="departement"
                        cx="50%" cy="50%" outerRadius={100} innerRadius={40} label>
                        {departement.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>📉 Absentéisme par Département</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={departement} barSize={50}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="departement" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="taux_absenteisme" name="Absentéisme" radius={[6, 6, 0, 0]}>
                        {departement.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={styles.tableBox}>
                <div style={styles.chartHeader}>
                  <h3 style={styles.chartTitle}>📋 Tableau Détaillé par Département</h3>
                </div>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeader}>
                      <th style={styles.th}>Département</th>
                      <th style={styles.th}>Effectif</th>
                      <th style={styles.th}>Turnover %</th>
                      <th style={styles.th}>Absentéisme</th>
                      <th style={styles.th}>Salaire Moyen</th>
                      <th style={styles.th}>Coût Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departement.map((d, i) => (
                      <tr key={i} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                        <td style={styles.td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: COLORS[i % COLORS.length] }} />
                            <strong>{d.departement}</strong>
                          </div>
                        </td>
                        <td style={styles.td}>{d.effectif}</td>
                        <td style={styles.td}>
                          <span style={{
                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                            backgroundColor: d.taux_turnover > 15 ? '#fff0f0' : '#f0fff4',
                            color: d.taux_turnover > 15 ? '#c53030' : '#276749',
                          }}>
                            {d.taux_turnover}%
                          </span>
                        </td>
                        <td style={styles.td}>{d.taux_absenteisme}</td>
                        <td style={styles.td}><strong>${d.salaire_moyen?.toLocaleString()}</strong></td>
                        <td style={styles.td}>${d.cout_salarial?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── PAGE EMPLOYÉS ── */}
          {activePage === 'employes' && employe && (
            <div>
              <div style={styles.cards}>
                <KpiCard icon="👥" value={employe.total} label="Total Employés" color="#667eea" />
                <KpiCard icon="👨" value={employe.genre.hommes} label="Hommes" color="#4facfe" />
                <KpiCard icon="👩" value={employe.genre.femmes} label="Femmes" color="#f093fb" />
                <KpiCard icon="📊" value={`${Math.round(employe.genre.femmes / employe.total * 100)}%`} label="Taux Féminisation" color="#a78bfa" />
              </div>
              <div style={styles.chartsRow}>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>👥 Répartition par Genre</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Hommes', value: employe.genre.hommes },
                          { name: 'Femmes', value: employe.genre.femmes },
                        ]}
                        cx="50%" cy="50%" outerRadius={90} innerRadius={40} dataKey="value" label
                      >
                        <Cell fill="#4facfe" />
                        <Cell fill="#f093fb" />
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>📅 Répartition par Ancienneté</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={employe.anciennete} barSize={45}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="tranche" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" name="Employés" radius={[6, 6, 0, 0]}>
                        {employe.anciennete?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div style={styles.chartBox}>
                <div style={styles.chartHeader}>
                  <h3 style={styles.chartTitle}>💍 Répartition par État Civil</h3>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={employe.etat_civil} dataKey="count" nameKey="etat"
                      cx="50%" cy="50%" outerRadius={90} innerRadius={40} label>
                      {employe.etat_civil.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── PAGE LISTE EMPLOYÉS ── */}
          {activePage === 'employes-liste' && <Employes />}

          {/* ── PAGE PERFORMANCE ── */}
          {activePage === 'performance' && (
            <div>
              <div style={styles.chartsRow}>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>⭐ Turnover par Niveau de Performance</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={performance.slice(0, 8)} barSize={35}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="niveau_performance" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar dataKey="taux_turnover" fill="#667eea" name="Turnover %" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="taux_absenteisme" fill="#f093fb" name="Absentéisme" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div style={styles.chartBox}>
                  <div style={styles.chartHeader}>
                    <h3 style={styles.chartTitle}>😊 Salaire par Satisfaction</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={performance.slice(0, 8)}>
                      <defs>
                        <linearGradient id="colorSalaire" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="satisfaction_emploi" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Area type="monotone" dataKey="salaire_moyen" stroke="#10b981" strokeWidth={2} fill="url(#colorSalaire)" name="Salaire Moyen $" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ── PAGE ÉVOLUTION ── */}
          {activePage === 'evolution' && (
            <div>
              <div style={styles.chartBox}>
                <div style={styles.chartHeader}>
                  <h3 style={styles.chartTitle}>📈 Évolution Turnover & Absentéisme</h3>
                  <span style={styles.chartBadge}>Par Trimestre</span>
                </div>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={trimestre}>
                    <defs>
                      <linearGradient id="t1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#667eea" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="t2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#e11d48" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="trimestre" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area type="monotone" dataKey="taux_turnover" stroke="#667eea" strokeWidth={3} fill="url(#t1)" name="Turnover %" />
                    <Area type="monotone" dataKey="taux_absenteisme" stroke="#e11d48" strokeWidth={3} fill="url(#t2)" name="Absentéisme" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={styles.chartBox}>
                <div style={styles.chartHeader}>
                  <h3 style={styles.chartTitle}>💰 Évolution du Coût Salarial</h3>
                  <span style={styles.chartBadge}>Par Trimestre</span>
                </div>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={trimestre}>
                    <defs>
                      <linearGradient id="t3" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="trimestre" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area type="monotone" dataKey="cout_salarial" stroke="#10b981" strokeWidth={3} fill="url(#t3)" name="Coût Salarial $" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── PAGE PRÉVISIONS ML ── */}
          {activePage === 'previsions' && <Previsions />}

        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: { display: 'flex', minHeight: '100vh', backgroundColor: '#f0f2f5' },
  loadingPage: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', height: '100vh',
    background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
  },
  loadingText: { color: 'white', fontSize: 18, marginBottom: 16, fontWeight: 600 },
  loadingBar: { width: 250, height: 5, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3 },
  loadingFill: { width: '70%', height: '100%', background: 'linear-gradient(90deg, #667eea, #764ba2)', borderRadius: 3 },
  sidebar: {
    background: 'linear-gradient(180deg, #0f0c29 0%, #1a1640 50%, #302b63 100%)',
    display: 'flex', flexDirection: 'column',
    boxShadow: '4px 0 24px rgba(0,0,0,0.4)',
    transition: 'width 0.3s ease', overflow: 'hidden',
  },
  sidebarLogo: {
    padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  sidebarLogoImg: { width: 110, objectFit: 'contain' },
  collapseBtn: {
    width: 28, height: 28, borderRadius: '50%', border: 'none',
    backgroundColor: 'rgba(255,255,255,0.1)', color: 'white',
    cursor: 'pointer', fontSize: 13, display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  sidebarSection: {
    padding: '12px 20px 6px',
    fontSize: 10, color: 'rgba(255,255,255,0.3)',
    letterSpacing: 1.5, fontWeight: 700,
  },
  nav: { flex: 1, padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 3 },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '11px 14px', borderRadius: 10, border: 'none',
    backgroundColor: 'transparent', color: 'rgba(255,255,255,0.5)',
    cursor: 'pointer', fontSize: 13, textAlign: 'left', width: '100%',
    transition: 'all 0.2s',
  },
  navItemActive: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '11px 14px', borderRadius: 10, border: 'none',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white', cursor: 'pointer', fontSize: 13,
    textAlign: 'left', width: '100%', fontWeight: 600,
    boxShadow: '0 4px 20px rgba(102,126,234,0.5)',
  },
  sidebarFooter: { padding: '12px', borderTop: '1px solid rgba(255,255,255,0.08)' },
  userCard: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 12px', borderRadius: 10, marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  userAvatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0,
  },
  userDetails: { flex: 1, overflow: 'hidden' },
  userName: { color: 'white', fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userRole: { color: 'rgba(255,255,255,0.4)', fontSize: 10, marginTop: 2 },
  logoutBtn: {
    width: '100%', padding: '9px', backgroundColor: 'rgba(225,29,72,0.12)',
    color: '#fc8181', border: '1px solid rgba(225,29,72,0.25)',
    borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600,
  },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 28px', backgroundColor: 'white',
    boxShadow: '0 1px 12px rgba(0,0,0,0.07)', position: 'sticky', top: 0, zIndex: 10,
  },
  headerIconBox: {
    width: 44, height: 44, borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  pageTitle: { fontSize: 20, fontWeight: 700, color: '#1a202c', margin: 0 },
  pageSubtitle: { fontSize: 12, color: '#a0aec0', margin: '2px 0 0' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 16 },
  headerBadge: {
    display: 'flex', alignItems: 'center', fontSize: 12,
    color: '#10b981', backgroundColor: '#f0fff4',
    padding: '5px 12px', borderRadius: 20, fontWeight: 600,
    border: '1px solid #c6f6d5',
  },
  headerDate: { fontSize: 12, color: '#718096' },
  content: { padding: '24px 28px' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  card: {
    backgroundColor: 'white', padding: '20px', borderRadius: 14,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  cardIconBox: { width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  cardValue: { fontSize: 26, fontWeight: 800, color: '#1a202c', marginBottom: 4 },
  cardLabel: { fontSize: 12, color: '#a0aec0', fontWeight: 500 },
  chartsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 },
  chartBox: {
    backgroundColor: 'white', padding: '20px', borderRadius: 14,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 24,
  },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  chartTitle: { fontSize: 14, fontWeight: 700, color: '#1a202c', margin: 0 },
  chartBadge: {
    fontSize: 11, padding: '3px 10px', borderRadius: 20,
    backgroundColor: '#ede9fe', color: '#5b21b6', fontWeight: 600,
  },
  tableBox: { backgroundColor: 'white', padding: '20px', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 24 },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { background: 'linear-gradient(135deg, #667eea, #764ba2)' },
  th: { padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: 13, fontWeight: 600 },
  trEven: { backgroundColor: '#fafafa' },
  trOdd: { backgroundColor: 'white' },
  td: { padding: '12px 16px', fontSize: 13, color: '#4a5568', borderBottom: '1px solid #f0f0f0' },
  summaryBox: { backgroundColor: 'white', padding: '20px', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginTop: 12 },
  summaryItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px', backgroundColor: '#f7f8fc', borderRadius: 10 },
  summaryIcon: { fontSize: 28 },
  summaryValue: { fontSize: 16, fontWeight: 700, color: '#1a202c' },
  summaryLabel: { fontSize: 11, color: '#a0aec0', marginTop: 2 },
};

export default Dashboard;