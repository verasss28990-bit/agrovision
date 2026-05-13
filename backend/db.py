import os
import psycopg2
from psycopg2 import pool
from dotenv import load_dotenv

# Загружаем .env из текущей папки
load_dotenv()

# Вывод для отладки (после загрузки)
print("DB_HOST:", os.getenv('DB_HOST'))
print("DB_PORT:", os.getenv('DB_PORT'))
print("DB_NAME:", os.getenv('DB_NAME'))
print("DB_USER:", os.getenv('DB_USER'))

_pool = None

def get_pool():
    global _pool
    if _pool is None:
        _pool = psycopg2.pool.SimpleConnectionPool(
            1, 10,
            host=os.getenv('DB_HOST', 'localhost'),
            port=os.getenv('DB_PORT', '5432'),
            dbname=os.getenv('DB_NAME', 'postgres'),
            user=os.getenv('DB_USER', 'postgres'),
            password=os.getenv('DB_PASSWORD', '')
        )
    return _pool

def get_connection():
    return get_pool().getconn()

def return_connection(conn):
    get_pool().putconn(conn)