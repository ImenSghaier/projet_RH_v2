from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy import func
from models import db, FaitsRH, DimEmploye, DimDepartement, DimPerformance, DimTemps

kpi_bp = Blueprint('kpi', __name__)


# ─────────────────────────────────────────
# GET /api/kpi/summary
# 4 cartes principales du dashboard
# ─────────────────────────────────────────
@kpi_bp.route('/summary', methods=['GET'])
@jwt_required()
def summary():
    """KPIs globaux : effectif, turnover, absentéisme, salaire moyen."""

    # Effectif total
    effectif_total = DimEmploye.query.count()

    # Taux de turnover global
    # = moyenne de taux_turnover dans faits_rh × 100
    result_turnover = db.session.query(
        func.avg(FaitsRH.taux_turnover)
    ).scalar()
    taux_turnover = round((result_turnover or 0) * 100, 2)

    # Taux absentéisme moyen
    result_abs = db.session.query(
        func.avg(FaitsRH.taux_absenteisme)
    ).scalar()
    taux_absenteisme = round(result_abs or 0, 2)

    # Salaire mensuel moyen
    result_salaire = db.session.query(
        func.avg(FaitsRH.salaire_mensuel)
    ).scalar()
    salaire_moyen = round(result_salaire or 0, 2)

    # Coût salarial total
    result_cout = db.session.query(
        func.sum(FaitsRH.salaire_mensuel)
    ).scalar()
    cout_total = round(result_cout or 0, 2)

    return jsonify({
        'effectif_total'  : effectif_total,
        'taux_turnover'   : taux_turnover,
        'taux_absenteisme': taux_absenteisme,
        'salaire_moyen'   : salaire_moyen,
        'cout_total'      : cout_total
    }), 200


# ─────────────────────────────────────────
# GET /api/kpi/departement
# KPIs par département pour BarChart
# ─────────────────────────────────────────
@kpi_bp.route('/departement', methods=['GET'])
@jwt_required()
def par_departement():
    """KPIs agrégés par département."""

    resultats = db.session.query(
        DimDepartement.nom_departement,
        func.count(FaitsRH.id_fait).label('effectif'),
        func.avg(FaitsRH.taux_turnover).label('turnover'),
        func.avg(FaitsRH.taux_absenteisme).label('absenteisme'),
        func.avg(FaitsRH.salaire_mensuel).label('salaire_moyen'),
        func.sum(FaitsRH.salaire_mensuel).label('cout_salarial')
    ).join(
        DimDepartement,
        FaitsRH.id_departement == DimDepartement.id_departement
    ).group_by(
        DimDepartement.nom_departement
    ).all()

    data = []
    for r in resultats:
        data.append({
            'departement'     : r.nom_departement,
            'effectif'        : r.effectif,
            'taux_turnover'   : round((r.turnover or 0) * 100, 2),
            'taux_absenteisme': round(r.absenteisme or 0, 2),
            'salaire_moyen'   : round(r.salaire_moyen or 0, 2),
            'cout_salarial'   : round(r.cout_salarial or 0, 2)
        })

    return jsonify(data), 200


# ─────────────────────────────────────────
# GET /api/kpi/performance
# KPIs par niveau de performance pour LineChart
# ─────────────────────────────────────────
@kpi_bp.route('/performance', methods=['GET'])
@jwt_required()
def par_performance():
    """KPIs agrégés par niveau de satisfaction et performance."""

    resultats = db.session.query(
        DimPerformance.niveau_performance,
        DimPerformance.satisfaction_emploi,
        func.count(FaitsRH.id_fait).label('effectif'),
        func.avg(FaitsRH.taux_turnover).label('turnover'),
        func.avg(FaitsRH.taux_absenteisme).label('absenteisme'),
        func.avg(FaitsRH.salaire_mensuel).label('salaire_moyen')
    ).join(
        DimPerformance,
        FaitsRH.id_performance == DimPerformance.id_performance
    ).group_by(
        DimPerformance.niveau_performance,
        DimPerformance.satisfaction_emploi
    ).order_by(
        DimPerformance.niveau_performance
    ).all()

    data = []
    for r in resultats:
        data.append({
            'niveau_performance' : r.niveau_performance,
            'satisfaction_emploi': r.satisfaction_emploi,
            'effectif'           : r.effectif,
            'taux_turnover'      : round((r.turnover or 0) * 100, 2),
            'taux_absenteisme'   : round(r.absenteisme or 0, 2),
            'salaire_moyen'      : round(r.salaire_moyen or 0, 2)
        })

    return jsonify(data), 200


# ─────────────────────────────────────────
# GET /api/kpi/employe
# Répartition employés pour PieChart
# ─────────────────────────────────────────
@kpi_bp.route('/employe', methods=['GET'])
@jwt_required()
def employe():
    """Répartition par genre, ancienneté et état civil."""

    employes = DimEmploye.query.all()

    # Répartition par genre
    hommes = sum(1 for e in employes if e.genre == 'Male')
    femmes = sum(1 for e in employes if e.genre == 'Female')

    # Répartition par tranche d'ancienneté
    tranches = {
        '0-2 ans' : 0,
        '3-5 ans' : 0,
        '6-10 ans': 0,
        '10+ ans' : 0
    }
    for e in employes:
        if e.anciennete <= 2:
            tranches['0-2 ans']  += 1
        elif e.anciennete <= 5:
            tranches['3-5 ans']  += 1
        elif e.anciennete <= 10:
            tranches['6-10 ans'] += 1
        else:
            tranches['10+ ans']  += 1

    # Répartition par état civil
    from collections import Counter
    etats = Counter(e.etat_civil for e in employes)

    return jsonify({
        'total'      : len(employes),
        'genre'      : {'hommes': hommes, 'femmes': femmes},
        'anciennete' : [{'tranche': k, 'count': v} for k, v in tranches.items()],
        'etat_civil' : [{'etat': k, 'count': v} for k, v in etats.items()]
    }), 200


# ─────────────────────────────────────────
# GET /api/kpi/trimestre
# KPIs par trimestre pour LineChart évolution
# ─────────────────────────────────────────
@kpi_bp.route('/trimestre', methods=['GET'])
@jwt_required()
def par_trimestre():
    """KPIs agrégés par trimestre."""

    resultats = db.session.query(
        DimTemps.trimestre,
        DimTemps.annee,
        func.count(FaitsRH.id_fait).label('effectif'),
        func.avg(FaitsRH.taux_turnover).label('turnover'),
        func.avg(FaitsRH.taux_absenteisme).label('absenteisme'),
        func.sum(FaitsRH.salaire_mensuel).label('cout_salarial')
    ).join(
        DimTemps,
        FaitsRH.id_temps == DimTemps.id_temps
    ).group_by(
        DimTemps.trimestre,
        DimTemps.annee
    ).order_by(
        DimTemps.trimestre
    ).all()

    data = []
    for r in resultats:
        data.append({
            'trimestre'       : f"T{r.trimestre} {r.annee}",
            'effectif'        : r.effectif,
            'taux_turnover'   : round((r.turnover or 0) * 100, 2),
            'taux_absenteisme': round(r.absenteisme or 0, 2),
            'cout_salarial'   : round(r.cout_salarial or 0, 2)
        })

    return jsonify(data), 200
    # ─────────────────────────────────────────
# GET /api/kpi/employes-liste
# Liste détaillée de tous les employés
# ─────────────────────────────────────────
@kpi_bp.route('/employes-liste', methods=['GET'])
@jwt_required()
def employes_liste():
    resultats = db.session.query(
        DimEmploye.age,
        DimEmploye.genre,
        DimEmploye.anciennete,
        DimDepartement.nom_departement,
        DimDepartement.job_role,
        DimPerformance.satisfaction_emploi,
        FaitsRH.salaire_mensuel,
        FaitsRH.taux_turnover,
    ).join(FaitsRH, FaitsRH.id_employe == DimEmploye.id_employe
    ).join(DimDepartement, FaitsRH.id_departement == DimDepartement.id_departement
    ).join(DimPerformance, FaitsRH.id_performance == DimPerformance.id_performance
    ).all()

    data = []
    for r in resultats:
        data.append({
            'age'         : r.age,
            'genre'       : r.genre,
            'anciennete'  : r.anciennete,
            'departement' : r.nom_departement,
            'poste'       : r.job_role,
            'satisfaction': r.satisfaction_emploi,
            'salaire'     : round(r.salaire_mensuel, 0),
            'turnover'    : int(r.taux_turnover),
        })
    return jsonify(data), 200