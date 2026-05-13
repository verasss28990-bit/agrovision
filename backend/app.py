import os
import hashlib
import uuid
import time
from flask import Flask, request, jsonify
from flask_cors import CORS
from db import get_connection, return_connection

app = Flask(__name__)
CORS(app, origins='http://localhost:3000')

# -------------------- АВТОРИЗАЦИЯ (простой токен в памяти) --------------------
# Хранилище токенов: {token: {"username": ..., "expires": ...}}
TOKENS = {}

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token(username):
    token = hashlib.sha256(f"{username}{uuid.uuid4()}{time.time()}".encode()).hexdigest()
    TOKENS[token] = {"username": username, "expires": time.time() + 86400}  # 24 часа
    return token

def verify_token(token):
    if token not in TOKENS:
        return None
    if TOKENS[token]["expires"] < time.time():
        del TOKENS[token]
        return None
    return TOKENS[token]["username"]

# Таблица users должна существовать. Если нет – создадим при первом запросе.
def ensure_users_table():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT NOW()
        )
    """)
    conn.commit()
    cur.close()
    return_connection(conn)

@app.route('/api/register', methods=['POST'])
def register():
    ensure_users_table()
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    conn = get_connection()
    cur = conn.cursor()
    # Проверяем, существует ли пользователь
    cur.execute("SELECT id FROM users WHERE username = %s", (username,))
    if cur.fetchone():
        cur.close()
        return_connection(conn)
        return jsonify({"error": "User already exists"}), 409

    pw_hash = hash_password(password)
    cur.execute("INSERT INTO users (username, password_hash) VALUES (%s, %s) RETURNING id", (username, pw_hash))
    conn.commit()
    cur.close()
    return_connection(conn)
    return jsonify({"message": "User created"}), 201

@app.route('/api/login', methods=['POST'])
def login():
    ensure_users_table()
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT password_hash FROM users WHERE username = %s", (username,))
    row = cur.fetchone()
    cur.close()
    return_connection(conn)

    if not row or row[0] != hash_password(password):
        return jsonify({"error": "Invalid credentials"}), 401

    token = generate_token(username)
    return jsonify({"token": token, "username": username}), 200

@app.route('/api/check_auth', methods=['GET'])
def check_auth():
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({"authenticated": False}), 401
    token = auth_header[7:]
    username = verify_token(token)
    if username:
        return jsonify({"authenticated": True, "username": username}), 200
    return jsonify({"authenticated": False}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header[7:]
        if token in TOKENS:
            del TOKENS[token]
    return jsonify({"message": "Logged out"}), 200

# -------------------- ДАННЫЕ ОСАДКОВ (из таблиц парсера) --------------------
def find_nearest_point(lat, lon):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute('SELECT id, название, широта, долгота FROM "точки"')
    points = cur.fetchall()
    cur.close()
    return_connection(conn)
    if not points:
        return None, None
    best_id = None
    best_name = None
    best_dist = float('inf')
    for pid, name, plat, plon in points:
        dist = (plat - lat)**2 + (plon - lon)**2
        if dist < best_dist:
            best_dist = dist
            best_id = pid
            best_name = name
    return best_id, best_name

@app.route('/api/rain_data', methods=['GET'])
def rain_data():
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)
    if lat is None or lon is None:
        return jsonify({"error": "lat and lon required"}), 400

    point_id, point_name = find_nearest_point(lat, lon)
    if not point_id:
        return jsonify({"error": "Нет точек в базе"}), 404

    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT "количество_мм", "время"
        FROM "осадки"
        WHERE "точка_id" = %s
        ORDER BY "время" DESC LIMIT 1
    """, (point_id,))
    row = cur.fetchone()
    cur.close()
    return_connection(conn)

    if row:
        precip_mm, dt = row
        return jsonify({
            "precipitation_mm": float(precip_mm),
            "timestamp": dt.isoformat() if dt else None,
            "nearest_point": point_name,
            "requested_coords": {"lat": lat, "lon": lon}
        })
    else:
        return jsonify({"error": "Нет данных об осадках", "nearest_point": point_name}), 404

@app.route('/api/soil_data', methods=['GET'])
def soil_data():
    # Пока заглушка (при необходимости замените на реальную таблицу почвы)
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)
    return jsonify({
        "demo": True,
        "layers": [
            {"depth_cm": 0, "moisture_percent": (hash(f"{lat},{lon}") % 30 + 10)},
            {"depth_cm": 10, "moisture_percent": (hash(f"{lat+10},{lon}") % 35 + 15)},
            {"depth_cm": 30, "moisture_percent": (hash(f"{lat+30},{lon}") % 40 + 20)}
        ],
        "soil_type": "Демонстрационный тип"
    })

@app.route('/api/points', methods=['GET'])
def get_points():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute('SELECT id, название, широта, долгота FROM "точки"')
    rows = cur.fetchall()
    cur.close()
    return_connection(conn)
    points = [{"id": r[0], "name": r[1], "lat": float(r[2]), "lon": float(r[3])} for r in rows]
    return jsonify(points)

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')