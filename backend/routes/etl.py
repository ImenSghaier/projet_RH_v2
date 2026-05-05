from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from etl.etl import run_etl

etl_bp = Blueprint('etl', __name__)


# ─────────────────────────────────────────
# POST /api/etl/run
# Déclenche le pipeline ETL manuellement
# ─────────────────────────────────────────
@etl_bp.route('/run', methods=['POST'])
@jwt_required()
def run():
    """Lance le pipeline ETL complet depuis l'interface."""
    try:
        run_etl()
        return jsonify({
            'message': 'Pipeline ETL exécuté avec succès',
            'statut' : 'success'
        }), 200
    except Exception as e:
        return jsonify({
            'message': f'Erreur ETL : {str(e)}',
            'statut' : 'error'
        }), 500