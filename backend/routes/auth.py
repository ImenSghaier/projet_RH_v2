from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from models import User
import bcrypt

auth_bp = Blueprint('auth', __name__)


# ─────────────────────────────────────────
# POST /api/auth/login
# ─────────────────────────────────────────
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()

    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Email et mot de passe requis'}), 400

    email    = data.get('email')
    password = data.get('password')

    # Recherche utilisateur
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'Utilisateur introuvable'}), 404

    # Vérification mot de passe
    password_correct = bcrypt.checkpw(
        password.encode('utf-8'),
        user.password_hash.encode('utf-8')
    )
    if not password_correct:
        return jsonify({'message': 'Mot de passe incorrect'}), 401

    # Génération token JWT
    token = create_access_token(identity=str(user.id_user))

    return jsonify({
        'message': 'Connexion réussie',
        'token'  : token,
        'email'  : user.email,
        'role'   : user.role
    }), 200