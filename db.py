
import mysql.connector
from dotenv import load_dotenv
import os
import getpass
load_dotenv()





load_dotenv()

def get_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT")),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        charset="utf8mb4",
        collation="utf8mb4_general_ci",
        ssl_disabled=True
    )
print("Database connected!")


def creat_tables():
    db=get_connection()
    cursor = db.cursor()

    # جدول کاربران
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        phone VARCHAR(11) NOT NULL UNIQUE,
        first_name VARCHAR(20),
        last_name VARCHAR(20),
        registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        password VARCHAR(255)
    )
    """)

    # جدول کامنت‌ها
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        comment_text TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    ) CHARACTER SET utf8mb4
      COLLATE utf8mb4_general_ci
""")
    print("Users table created!")
    print("Comments table created!")
    db.commit()
    cursor.close()
    db.close()


if __name__ == "__main__":
        db = get_connection()
        print("Database connected!")
        db.close()

        creat_tables()




from db import get_connection

db = get_connection()
cursor = db.cursor()

cursor.execute("""
ALTER TABLE users
CONVERT TO CHARACTER SET utf8mb4
COLLATE utf8mb4_general_ci
""")
#cursor.execute("""
#ALTER TABLE users
#ADD COLUMN score FLOAT DEFAULT 0;
#""")
db.commit()

print("Users table updated!")
#cursor.execute("DESCRIBE users;")

#for row in cursor.fetchall():
    #print(row)
cursor.close()
db.close()





