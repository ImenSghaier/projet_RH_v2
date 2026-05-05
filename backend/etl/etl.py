import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
import logging
import os

from models import db, DimEmploye, DimDepartement, DimPerformance, DimTemps, FaitsRH

# ─────────────────────────────────────────
# CONFIGURATION LOGS
# ─────────────────────────────────────────
logging.basicConfig(
    filename='etl.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

DATA_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'data')


def extract():
    """Lit le fichier IBM HR CSV et retourne un DataFrame."""
    logging.info("=== EXTRACT : début ===")
    try:
        filepath = os.path.join(DATA_FOLDER, 'WA_Fn-UseC_-HR-Employee-Attrition.csv')
        df = pd.read_csv(filepath)

        # Vérification colonnes obligatoires
        cols_required = [
            'EmployeeNumber', 'Age', 'Gender', 'Department', 'JobRole',
            'Attrition', 'MonthlyIncome', 'YearsAtCompany', 'JobSatisfaction',
            'PerformanceRating', 'EnvironmentSatisfaction', 'WorkLifeBalance',
            'OverTime', 'DistanceFromHome', 'Education', 'MaritalStatus'
        ]
        for col in cols_required:
            if col not in df.columns:
                raise ValueError(f"Colonne manquante : {col}")

        # Suppression des doublons
        df = df.drop_duplicates(subset='EmployeeNumber')

        logging.info(f"Extract OK → {len(df)} employés chargés")
        print(f"✅ Extract OK → {len(df)} employés chargés")
        return df

    except Exception as e:
        logging.error(f"Erreur Extract : {e}")
        raise

def transform(df):
    """Nettoie les données et prépare les 4 dimensions + table de faits."""
    logging.info("=== TRANSFORM : début ===")

    # ── Nettoyage général ──
    df['Gender']       = df['Gender'].str.strip()
    df['Department']   = df['Department'].str.strip()
    df['JobRole']      = df['JobRole'].str.strip()
    df['MaritalStatus']= df['MaritalStatus'].str.strip()
    df['Attrition']    = df['Attrition'].str.strip()
    df['OverTime']     = df['OverTime'].str.strip()

    # ── Conversion Attrition → numérique ──
    # Yes = 1.0 (parti), No = 0.0 (resté)
    df['taux_turnover'] = df['Attrition'].apply(
        lambda x: 1.0 if x == 'Yes' else 0.0
    )

    # ── Conversion OverTime → numérique ──
    df['heures_sup'] = df['OverTime'].apply(
        lambda x: 1 if x == 'Yes' else 0
    )

    # ── Calcul taux absentéisme ──
    # Formule : plus l'ancienneté est haute et satisfaction basse = plus d'absence
    # On normalise entre 0 et 100
    df['taux_absenteisme'] = (
        (5 - df['JobSatisfaction']) * 5 +
        df['DistanceFromHome'] * 0.5
    ).round(2)

    # ── Dim_Temps : on utilise l'année 2024 ──
    # On répartit les employés sur 4 trimestres selon leur ancienneté
    df['annee']     = 2024
    df['trimestre'] = df['YearsAtCompany'].apply(
        lambda x: 1 if x <= 2 else (2 if x <= 5 else (3 if x <= 10 else 4))
    )
    df['mois'] = df['trimestre'].apply(
        lambda x: 1 if x == 1 else (4 if x == 2 else (7 if x == 3 else 10))
    )

    logging.info(f"Transform OK → {len(df)} lignes prêtes")
    print(f"✅ Transform OK → {len(df)} lignes transformées")
    return df

def load(df):
    """Charge les données dans le datamart PostgreSQL (schéma en étoile)."""
    logging.info("=== LOAD : début ===")

    # ── Vider les tables dans l'ordre (clés étrangères) ──
    FaitsRH.query.delete()
    DimEmploye.query.delete()
    DimDepartement.query.delete()
    DimPerformance.query.delete()
    DimTemps.query.delete()
    db.session.commit()
    print("🗑️  Tables vidées")

    # ── LOAD Dim_Temps ──
    temps_map = {}
    temps_uniques = df[['annee','trimestre','mois']].drop_duplicates()
    for _, row in temps_uniques.iterrows():
        t = DimTemps(
            annee     = int(row['annee']),
            trimestre = int(row['trimestre']),
            mois      = int(row['mois'])
        )
        db.session.add(t)
        db.session.flush()  # pour récupérer l'id généré
        temps_map[(int(row['annee']), int(row['trimestre']))] = t.id_temps
    db.session.commit()
    print(f"✅ Dim_Temps chargée → {len(temps_map)} enregistrements")

    # ── LOAD Dim_Departement ──
    dept_map = {}
    depts_uniques = df[['Department','JobRole']].drop_duplicates(subset='Department')
    for _, row in depts_uniques.iterrows():
        d = DimDepartement(
            nom_departement = row['Department'],
            job_role        = row['JobRole']
        )
        db.session.add(d)
        db.session.flush()
        dept_map[row['Department']] = d.id_departement
    db.session.commit()
    print(f"✅ Dim_Departement chargée → {len(dept_map)} enregistrements")

    # ── LOAD Dim_Performance ──
    perf_map = {}
    perfs_uniques = df[['PerformanceRating','JobSatisfaction',
                         'EnvironmentSatisfaction','WorkLifeBalance']]\
                         .drop_duplicates()
    for _, row in perfs_uniques.iterrows():
        key = (int(row['PerformanceRating']), int(row['JobSatisfaction']),
               int(row['EnvironmentSatisfaction']), int(row['WorkLifeBalance']))
        if key not in perf_map:
            p = DimPerformance(
                niveau_performance  = int(row['PerformanceRating']),
                satisfaction_emploi = int(row['JobSatisfaction']),
                satisfaction_env    = int(row['EnvironmentSatisfaction']),
                equilibre_vie       = int(row['WorkLifeBalance'])
            )
            db.session.add(p)
            db.session.flush()
            perf_map[key] = p.id_performance
    db.session.commit()
    print(f"✅ Dim_Performance chargée → {len(perf_map)} enregistrements")

    # ── LOAD Dim_Employe ──
    emp_map = {}
    for _, row in df.iterrows():
        e = DimEmploye(
            employee_number  = int(row['EmployeeNumber']),
            age              = int(row['Age']),
            genre            = row['Gender'],
            anciennete       = int(row['YearsAtCompany']),
            niveau_education = int(row['Education']),
            etat_civil       = row['MaritalStatus']
        )
        db.session.add(e)
        db.session.flush()
        emp_map[int(row['EmployeeNumber'])] = e.id_employe
    db.session.commit()
    print(f"✅ Dim_Employe chargée → {len(emp_map)} enregistrements")

    # ── LOAD Faits_RH ──
    for _, row in df.iterrows():
        key_perf = (int(row['PerformanceRating']), int(row['JobSatisfaction']),
                    int(row['EnvironmentSatisfaction']), int(row['WorkLifeBalance']))
        fait = FaitsRH(
            id_employe     = emp_map[int(row['EmployeeNumber'])],
            id_departement = dept_map[row['Department']],
            id_performance = perf_map[key_perf],
            id_temps       = temps_map[(int(row['annee']), int(row['trimestre']))],
            salaire_mensuel   = float(row['MonthlyIncome']),
            taux_turnover     = float(row['taux_turnover']),
            taux_absenteisme  = float(row['taux_absenteisme']),
            heures_sup        = int(row['heures_sup']),
            distance_domicile = int(row['DistanceFromHome'])
        )
        db.session.add(fait)

    db.session.commit()
    print(f"✅ Faits_RH chargée → {len(df)} enregistrements")
    logging.info("Load OK")


# ─────────────────────────────────────────
# FONCTION PRINCIPALE
# ─────────────────────────────────────────
def run_etl():
    """Lance le pipeline complet Extract → Transform → Load."""
    print("\n🚀 Lancement du pipeline ETL...\n")
    try:
        df = extract()
        df = transform(df)
        load(df)
        print("\n✅ Pipeline ETL terminé avec succès !\n")
        logging.info("Pipeline ETL complet OK")
    except Exception as e:
        logging.error(f"Erreur pipeline : {e}")
        print(f"\n❌ Erreur : {e}")
        raise