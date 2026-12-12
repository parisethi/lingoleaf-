import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import learner
import lessons
import social

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(learner.router)
app.include_router(lessons.router)
app.include_router(social.router)


@app.get("/health")
def health():
    return {"status": "ok"}
