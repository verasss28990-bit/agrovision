import psycopg2

conn = psycopg2.connect(
    host="192.168.0.104",
    port=5432,
    dbname="Погодные данные",   # спросите у коллеги
    user="remote_user",       # или postgres
    password="12345"
)
cur = conn.cursor()
cur.execute("SELECT version();")
print(cur.fetchone())
cur.close()
conn.close()