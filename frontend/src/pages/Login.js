import React, { useState } from 'react';
import API from '../services/api';
import logo from '../stou.png';
function Login({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('email', response.data.email);
      onLogin();
    } catch (err) {
      setError('Email ou mot de passe incorrect');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setLoading(true);
    try {
      await API.post('/auth/register', { email, password, nom, prenom, role });
      setSuccess('Compte créé avec succès ! Connectez-vous maintenant.');
      setIsLogin(true);
      setEmail(''); setPassword(''); setConfirmPassword('');
      setNom(''); setPrenom('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du compte');
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* LOGO */}
        <div style={styles.logoArea}>
          <img src={logo} alt="Aptorh" style={styles.logo} />
        </div>

        {/* TABS */}
        <div style={styles.tabs}>
          <button
            style={isLogin ? styles.tabActive : styles.tab}
            onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
          >
            Connexion
          </button>
          <button
            style={!isLogin ? styles.tabActive : styles.tab}
            onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
          >
            Créer un compte
          </button>
        </div>

        {error   && <div style={styles.error}>⚠️ {error}</div>}
        {success && <div style={styles.successMsg}>✅ {success}</div>}

        {isLogin ? (
          <form onSubmit={handleLogin}>
            <div style={styles.field}>
              <label style={styles.label}>Adresse email</label>
              <input type="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input} placeholder="exemple@aptorh.com" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Mot de passe</label>
              <input type="password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input} placeholder="••••••••" required />
            </div>
            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? '⏳ Connexion...' : 'Se connecter'}
            </button>
            <div style={styles.hintBox}>
              <span style={styles.hintText}>Démo : admin@rh.com / admin123</span>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Nom</label>
                <input type="text" value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  style={styles.input} placeholder="Votre nom" required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Prénom</label>
                <input type="text" value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  style={styles.input} placeholder="Votre prénom" required />
              </div>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Adresse email</label>
              <input type="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input} placeholder="nom.prenom@entreprise.com" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Rôle</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} style={styles.input}>
                <option value="admin">Administrateur RH</option>
                <option value="manager">Manager</option>
                <option value="viewer">Consultant</option>
              </select>
            </div>
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Mot de passe</label>
                <input type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input} placeholder="Min. 6 caractères" required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Confirmer</label>
                <input type="password" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={styles.input} placeholder="Répétez" required />
              </div>
            </div>
            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? '⏳ Création...' : 'Créer mon compte'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
  },
  card: {
    backgroundColor: 'white', padding: '40px',
    borderRadius: '20px', width: '460px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
  },
  logoArea: { textAlign: 'center', marginBottom: '24px' },
  logo: { width: '160px', objectFit: 'contain' },
  tabs: {
    display: 'flex', marginBottom: '24px',
    borderRadius: '10px', overflow: 'hidden',
    border: '1px solid #e2e8f0',
  },
  tab: {
    flex: 1, padding: '11px', border: 'none',
    backgroundColor: '#f7f8fc', color: '#718096',
    cursor: 'pointer', fontSize: '14px',
  },
  tabActive: {
    flex: 1, padding: '11px', border: 'none',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white', cursor: 'pointer',
    fontSize: '14px', fontWeight: '600',
  },
  error: {
    backgroundColor: '#fff5f5', color: '#c53030',
    padding: '10px 14px', borderRadius: '8px',
    marginBottom: '16px', fontSize: '13px',
    border: '1px solid #fed7d7',
  },
  successMsg: {
    backgroundColor: '#f0fff4', color: '#276749',
    padding: '10px 14px', borderRadius: '8px',
    marginBottom: '16px', fontSize: '13px',
    border: '1px solid #c6f6d5',
  },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  field: { marginBottom: '16px' },
  label: {
    display: 'block', marginBottom: '6px',
    fontSize: '13px', fontWeight: '600', color: '#4a5568',
  },
  input: {
    width: '100%', padding: '11px 14px',
    borderRadius: '8px', border: '1.5px solid #e2e8f0',
    fontSize: '14px', boxSizing: 'border-box',
    backgroundColor: '#f7f8fc', color: '#2d3748',
  },
  button: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white', border: 'none', borderRadius: '10px',
    fontSize: '15px', fontWeight: '600', cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
  },
  hintBox: {
    textAlign: 'center', marginTop: '14px',
    padding: '8px', backgroundColor: '#f7f8fc',
    borderRadius: '8px', border: '1px dashed #e2e8f0',
  },
  hintText: { fontSize: '12px', color: '#a0aec0' },
};

export default Login;