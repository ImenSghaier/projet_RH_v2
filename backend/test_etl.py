from app import create_app
from etl.etl import run_etl

app = create_app()

with app.app_context():
    run_etl()