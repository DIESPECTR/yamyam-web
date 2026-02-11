from pydantic import BaseModel
from typing import Optional

class UserProfile(BaseModel):
    user_id: str
    name: str
    age: int
    weight: float
    height: float
    gender: str # male/female
    activity: float # 1.2 to 1.9
    goal: str # lose/maintain/gain
    protein_goal: Optional[str] = "normal"  # normal (1g/kg), active (1.6g/kg), gain (2g/kg)
    target_weight: Optional[float] = None
    target_date: Optional[str] = None # ISO Format YYYY-MM-DD
    calorie_target: Optional[int] = None
    last_weigh_in_date: Optional[str] = None
