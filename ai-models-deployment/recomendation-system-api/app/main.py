# app/main.py
from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from typing import List, Optional
import os

from .recommender import RealTimeSystem

app = FastAPI(title="Hybrid Recommender API")

# instantiate system once (loads model & tokenizer)
RTS = RealTimeSystem(
    model_path=os.environ.get("MODEL_PATH"),
    model_id=os.environ.get("MODEL_ID")
)

class JobIn(BaseModel):
    title: str
    description: str

class CVIn(BaseModel):
    cv: dict

class InteractIn(BaseModel):
    job_title: str

@app.get("/health")
def health():
    return {"status":"ok", "jobs_count": len(RTS.jobs)}

@app.post("/job")
def add_job(item: JobIn):
    RTS.post_job(item.title, item.description)
    return {"status":"ok", "title": item.title}

@app.post("/user/cv")
def create_user(cv_in: CVIn):
    RTS.create_user_from_cv(cv_in.cv)
    return {"status":"ok"}

@app.get("/recommend")
def recommend(top_k: Optional[int]=10):
    recs = RTS.recommend(top_k=top_k)
    return {"recommendations": recs}

@app.post("/interact")
def interact(body: InteractIn):
    r = RTS.interact(body.job_title)
    return r
