from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# ─────────────────────────────────────────
# DIMENSION 1 : Dim_Employe
# ─────────────────────────────────────────
class DimEmploye(db.Model):
    __tablename__ = 'dim_employe'

    id_employe       = db.Column(db.Integer, primary_key=True)
    employee_number  = db.Column(db.Integer, unique=True, nullable=False)
    age              = db.Column(db.Integer)
    genre            = db.Column(db.String(10))
    anciennete       = db.Column(db.Integer)   # YearsAtCompany
    niveau_education = db.Column(db.Integer)   # Education (1-5)
    etat_civil       = db.Column(db.String(20)) # MaritalStatus

    # Relation vers table de faits
    faits = db.relationship('FaitsRH', backref='employe', lazy=True)


# ─────────────────────────────────────────
# DIMENSION 2 : Dim_Departement
# ─────────────────────────────────────────
class DimDepartement(db.Model):
    __tablename__ = 'dim_departement'

    id_departement = db.Column(db.Integer, primary_key=True)
    nom_departement = db.Column(db.String(100), unique=True, nullable=False)
    job_role        = db.Column(db.String(100))

    # Relation vers table de faits
    faits = db.relationship('FaitsRH', backref='departement', lazy=True)


# ─────────────────────────────────────────
# DIMENSION 3 : Dim_Performance
# ─────────────────────────────────────────
class DimPerformance(db.Model):
    __tablename__ = 'dim_performance'

    id_performance      = db.Column(db.Integer, primary_key=True)
    niveau_performance  = db.Column(db.Integer)  # PerformanceRating (1-4)
    satisfaction_emploi = db.Column(db.Integer)  # JobSatisfaction (1-4)
    satisfaction_env    = db.Column(db.Integer)  # EnvironmentSatisfaction
    equilibre_vie       = db.Column(db.Integer)  # WorkLifeBalance (1-4)

    # Relation vers table de faits
    faits = db.relationship('FaitsRH', backref='performance', lazy=True)


# ─────────────────────────────────────────
# DIMENSION 4 : Dim_Temps
# ─────────────────────────────────────────
class DimTemps(db.Model):
    __tablename__ = 'dim_temps'

    id_temps   = db.Column(db.Integer, primary_key=True)
    annee      = db.Column(db.Integer, nullable=False)
    trimestre  = db.Column(db.Integer)  # 1, 2, 3, 4
    mois       = db.Column(db.Integer)  # 1 à 12

    # Relation vers table de faits
    faits = db.relationship('FaitsRH', backref='temps', lazy=True)


# ─────────────────────────────────────────
# TABLE DE FAITS : Faits_RH
# C'est le centre de l'étoile !
# ─────────────────────────────────────────
class FaitsRH(db.Model):
    __tablename__ = 'faits_rh'

    id_fait        = db.Column(db.Integer, primary_key=True)

    # Clés étrangères vers les dimensions
    id_employe     = db.Column(db.Integer, db.ForeignKey('dim_employe.id_employe'),         nullable=False)
    id_departement = db.Column(db.Integer, db.ForeignKey('dim_departement.id_departement'), nullable=False)
    id_performance = db.Column(db.Integer, db.ForeignKey('dim_performance.id_performance'), nullable=False)
    id_temps       = db.Column(db.Integer, db.ForeignKey('dim_temps.id_temps'),             nullable=False)

    # ── Mesures / KPIs (aucune case vide) ──
    salaire_mensuel   = db.Column(db.Float,   nullable=False)  # MonthlyIncome
    taux_turnover     = db.Column(db.Float,   nullable=False)  # 1.0 = parti, 0.0 = resté
    taux_absenteisme  = db.Column(db.Float,   nullable=False)  # calculé depuis YearsAtCompany
    heures_sup        = db.Column(db.Integer, nullable=False)  # OverTime (0 ou 1)
    distance_domicile = db.Column(db.Integer, nullable=False)  # DistanceFromHome


# ─────────────────────────────────────────
# TABLE USERS : Authentification
# ─────────────────────────────────────────
class User(db.Model):
    __tablename__ = 'users'

    id_user       = db.Column(db.Integer, primary_key=True)
    email         = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    role          = db.Column(db.String(50), default='admin')