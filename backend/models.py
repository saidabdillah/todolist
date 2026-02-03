from pydantic import BaseModel, Field

class TodoCreate(BaseModel):
    text: str = Field(..., min_length=3, max_length=100)

class TodoUpdate(BaseModel):
    text: str = Field(..., min_length=3, max_length=100)
 