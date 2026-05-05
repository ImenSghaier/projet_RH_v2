from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from models import db, User
import bcrypt

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialisation des extensions
    db.init_app(app)
    CORS(app)
    JWTManager(app)

    # Création des tables + compte admin
    with app.app_context():
        db.create_all()
        creer_admin(app)

    # Enregistrement des routes
    from routes.auth      import auth_bp
    from routes.kpi       import kpi_bp
    from routes.etl       import etl_bp

    app.register_blueprint(auth_bp,  url_prefix='/api/auth')
    app.register_blueprint(kpi_bp,   url_prefix='/api/kpi')
    app.register_blueprint(etl_bp,   url_prefix='/api/etl')

    return app


def creer_admin(app):
    """Crée le compte admin par défaut si inexistant."""
    with app.app_context():
        if not User.query.first():
            password_hash = bcrypt.hashpw(
                'admin123'.encode('utf-8'),
                bcrypt.gensalt()
            ).decode('utf-8')

            admin = User(
                email='admin@rh.com',
                password_hash=password_hash,
                role='admin'
            )
            db.session.add(admin)
            db.session.commit()
            print("✅ Compte admin créé : admin@rh.com / admin123")


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)