from db import get_connection
import random as rd
import string
import json
from ollama import chat
from ollama import ChatResponse
letters = string.ascii_lowercase
from collections import Counter



import json
from ollama import chat


class comment_rate:

    def __init__(self, id, awnser, comment):
        self.id = id
        self.awnser = awnser
        self.comment = comment
        self.score = 0

    def calculate_total_score(self):

        # امتیاز پاسخ‌ها از 10
        count = sum(
            1 for answer in self.awnser
            if answer.strip()
        )

        self.score = (count / 6) * 10

        # امتیاز کامنت با LLM
        if self.comment.strip():

            response = chat(
                model="gemma3:4b",
                messages=[
                    {
                        "role": "system",
                        "content": """
                        میزان قدردانی و رضایت واقعی مشتری
                        از کافه را از 1 تا 5 نمره بده.

                        1 = بسیار کم
                        2 = کم
                        3 = متوسط
                        4 = زیاد
                        5 = بسیار زیاد
                        فقط یک عدد از 1 تا 5 خروجی بده. 
                        هیچ توضیحی ننویس. 
                        اگر کامنت بی‌معنی یا نامرتبط بود عدد 0 بده.

                        فقط عدد صحیح را برگردان.
                        """
                    },
                    {
                        "role": "user",
                        "content": self.comment
                    }
                ],
                options={"temperature": 0}
            )

            llm_score = int(response.message.content.strip())

            if 1 <= llm_score <= 5:
                self.score += llm_score

        return {
            "id": self.id,
            "score": self.score
        }


def Lucky_Draw(list_of_id):
    final_id_list = []

                                #ساخت کارت های قرعه کشی
    for user_id, score in list_of_id:
        final_id_list.extend([user_id] * int(score))
        rd.shuffle(final_id_list)
    return final_id_list


def draw(ids,loop_num):
    y=len(ids)
    id_list=[]
    count=0
    while count<loop_num:
        num=rd.randint(0,y-1)
        id=ids[num]
        id_list.append(id)
        count+=1
    winner=Counter(id_list)
    winner_id=winner.most_common(3)
    return winner_id

db=get_connection()
cursor=db.cursor()



cursor.execute("""
SELECT *
 FROM users
 WHERE PASSWORD = '' OR password IS NULL
 """)

results=cursor.fetchall()


for user in results:
        k = ""

        for i in range(4):
            num = rd.randint(0, 25)
            k += letters[num]
    
    
        phone=user[1]
    
        password=k + phone[5:10]
        cursor.execute("""
            UPDATE users
            SET password = %s
            WHERE id = %s
        """, (password, user[0]))
        


db.commit()
cursor.execute("""SELECT *
FROM comments""")
comments=[]
test=cursor.fetchall()
for user in test:
    data = json.loads(user[2])

    answers = []
    comments = []

    for item in data["answers"]:
        awnser = item["answer"]
        comment = item["comment"]

        answers.append(awnser)

        if comment.strip():
            comments.append(comment)

    id = user[1]

    rate = comment_rate(id, answers, " ".join(comments))
    result = rate.calculate_total_score()

    cursor.execute("""
    UPDATE users
    SET score=%s
    WHERE id = %s AND score = 0.0
    """,(result['score'],result['id']))
    

cursor.execute("""
SELECT id , score
FROM users
""")
id_score=cursor.fetchall()
watch=Lucky_Draw(id_score)
last_of_lukys=draw(watch,2000)
print(last_of_lukys)
cursor.close()
db.close()




         

           