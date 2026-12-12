import random
from datetime import date, timedelta, datetime

from database import Base, SessionLocal, engine
from models import Course, Exercise, Lesson, Skill, SkillProgress, Unit, User, XPEvent

# skill title: (words, sentences)
# sentence = (Spanish, English, word to blank out, wrong choices)
CONTENT = {
    "Basics": (
        {"el niño": "the boy", "la niña": "the girl", "el hombre": "the man", "la mujer": "the woman"},
        [("yo soy un niño", "I am a boy", "soy", ["eres", "es"]),
         ("ella es una mujer", "she is a woman", "mujer", ["niño", "hombre"])],
    ),
    "Greetings": (
        {"hola": "hello", "adiós": "goodbye", "gracias": "thank you", "por favor": "please"},
        [("hola me llamo Ana", "hello my name is Ana", "llamo", ["como", "bebo"]),
         ("gracias y adiós", "thank you and goodbye", "adiós", ["hola", "favor"])],
    ),
    "Food": (
        {"el pan": "the bread", "el agua": "the water", "la leche": "the milk", "la manzana": "the apple"},
        [("yo como pan", "I eat bread", "como", ["bebo", "soy"]),
         ("ella bebe agua", "she drinks water", "agua", ["pan", "manzana"])],
    ),
    "Family": (
        {"la madre": "the mother", "el padre": "the father", "el hermano": "the brother", "la hermana": "the sister"},
        [("mi madre es alta", "my mother is tall", "madre", ["padre", "hermano"]),
         ("él es mi hermano", "he is my brother", "es", ["soy", "eres"])],
    ),
    "Animals": (
        {"el perro": "the dog", "el gato": "the cat", "el pájaro": "the bird", "el caballo": "the horse"},
        [("el perro bebe agua", "the dog drinks water", "perro", ["gato", "pan"]),
         ("yo tengo un gato", "I have a cat", "tengo", ["bebo", "soy"])],
    ),
}


def shuffled(items):
    return random.sample(list(items), len(items))


def make_lesson(number, words, sentence):
    spanish, english, blank, wrong = sentence
    target_es, target_en = list(words.items())[number]

    exercises = [
        ("multiple_choice", f"Which one means “{target_en}”?",
         {"choices": shuffled(words)}, {"value": target_es}),
        ("word_bank", f"Translate: {spanish}",
         {"words": shuffled(english.split() + ["we", "green"])}, {"value": english}),
        ("match_pairs", "Tap the matching pairs",
         {"left": shuffled(words), "right": shuffled(words.values())}, {"pairs": words}),
        ("fill_blank", f"Fill in the blank: {english}",
         {"sentence": spanish.replace(blank, "___", 1), "choices": shuffled(wrong + [blank])},
         {"value": blank}),
        ("type_answer", f"Type in Spanish: “{target_en}”", {}, {"value": target_es}),
    ]

    return Lesson(
        position=number + 1,
        exercises=[
            Exercise(position=i, type=t, prompt=p, data=d, answer=a)
            for i, (t, p, d, a) in enumerate(exercises, start=1)
        ],
    )


def make_skill(position, title):
    words, sentences = CONTENT[title]
    lessons = [make_lesson(n, words, s) for n, s in enumerate(sentences)]
    return Skill(title=title, position=position, lessons=lessons)


def seed():
    # Start fresh every time (this deletes existing data)
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)

    basics = make_skill(1, "Basics")
    course = Course(title="Spanish", units=[
        Unit(title="Say hello", position=1,
             skills=[basics, make_skill(2, "Greetings"), make_skill(3, "Food")]),
        Unit(title="People and pets", position=2,
             skills=[make_skill(1, "Family"), make_skill(2, "Animals")]),
    ])

    yesterday = date.today() - timedelta(days=1)
    learner = User(username="learner", streak=3, last_active_date=yesterday)
    others = [User(username=name) for name in ["Asha", "Ben", "Chen", "Diya"]]

    with SessionLocal() as db:
        db.add_all([course, learner, *others])
        db.flush()  # gives every row its ID

        db.add(SkillProgress(user_id=learner.id, skill_id=basics.id, lessons_completed=2))
        db.add(XPEvent(user_id=learner.id, amount=40,
                       created_at=datetime.now() - timedelta(days=1)))
        for user, xp in zip(others, [120, 90, 60, 30]):
            db.add(XPEvent(user_id=user.id, amount=xp))

        db.commit()
        print("Seeded", db.query(Skill).count(), "skills,",
              db.query(Lesson).count(), "lessons,",
              db.query(Exercise).count(), "exercises")


if __name__ == "__main__":
    seed()