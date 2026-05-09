import os
from urllib.parse import quote_plus

password = quote_plus('postgres')

class Config:
    # PostgreSQL
    SQLALCHEMY_DATABASE_URI = f'postgresql://postgres:{password}@localhost:5432/rh_datamart'
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Clé secrète JWT
    JWT_SECRET_KEY = 'rh_secret_key_2024'

    # Dossier dataset
    DATA_FOLDER = os.path.join(os.path.dirname(__file__), 'data')