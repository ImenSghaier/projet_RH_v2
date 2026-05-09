from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from models import db, User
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

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'Utilisateur introuvable'}), 404

    password_correct = bcrypt.checkpw(
        password.encode('utf-8'),
        user.password_hash.encode('utf-8')
    )
    if not password_correct:
        return jsonify({'message': 'Mot de passe incorrect'}), 401

    token = create_access_token(identity=str(user.id_user))

    return jsonify({
        'message': 'Connexion réussie',
        'token'  : token,
        'email'  : user.email,
        'role'   : user.role
    }), 200


# ─────────────────────────────────────────
# POST /api/auth/register
# ─────────────────────────────────────────
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()

    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Email et mot de passe requis'}), 400

    email    = data.get('email')
    password = data.get('password')

    # Vérifier si l'email existe déjà
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Cet email est déjà utilisé'}), 409

    # Créer le nouveau compte
    password_hash = bcrypt.hashpw(
        password.encode('utf-8'),
        bcrypt.gensalt()
    ).decode('utf-8')

    new_user = User(
        email=email,
        password_hash=password_hash,
        role='admin'
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({'message': 'Compte créé avec succès'}), 201