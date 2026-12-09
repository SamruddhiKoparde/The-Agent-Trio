from typing import List, Literal
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from planner_agents import run_agent_trio_pipeline

app = FastAPI(
    title="The Agent Trio — Event Planning API",
    version="1.0.0",
    description="Multi-agent event planner: Mastermind -> Workhorse -> Devil's Advocate -> Revision",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class EventRequest(BaseModel):
    eventType: str = Field(default="College Tech Workshop", min_length=1)
    date: str = Field(default="2026-12-23")
    startTime: str = Field(default="10:00")
    durationHours: float = Field(default=4.0, ge=0.5, le=24.0)
    currency: str = Field(default="₹")
    budget: int = Field(default=15000, ge=100)
    guests: int = Field(default=60, ge=1, le=5000)
    venueType: Literal["Indoor", "Outdoor", "Hybrid"] = "Indoor"
    constraints: List[str] = Field(default_factory=list)


@app.get("/health")
def health_check():
    return {"status": "ok", "agents": ["Mastermind", "Workhorse", "DevilsAdvocate"]}


@app.post("/api/plan")
def generate_event_plan(req: EventRequest):
    return run_agent_trio_pipeline(req.model_dump())
