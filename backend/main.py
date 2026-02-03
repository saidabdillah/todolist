from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv
import os
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= ENV VALIDATION =================
MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")

if not MONGO_URI or not DB_NAME:
    raise RuntimeError("ENV MONGO_URI / DB_NAME belum diset")

# ================= MONGO =================
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
collection = db["todos"]

# ================= SCHEMA =================
class TodoCreate(BaseModel):
    text: str = Field(..., min_length=3)

class TodoUpdate(BaseModel):
    text: str = Field(..., min_length=3)

# ================= HELPER =================
def serialize(todo):
    return {
        "id": str(todo["_id"]),
        "text": todo["text"]
    }

def validate_object_id(id: str):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="ID tidak valid")
    return ObjectId(id)

# ================= ROUTES =================
@app.get("/todos")
def get_todos():
    return [serialize(todo) for todo in collection.find()]

@app.post("/todos")
def create_todo(todo: TodoCreate):
    result = collection.insert_one({"text": todo.text})
    return {
        "id": str(result.inserted_id),
        "text": todo.text
    }

@app.put("/todos/{todo_id}")
def update_todo(todo_id: str, todo: TodoUpdate):
    oid = validate_object_id(todo_id)

    result = collection.update_one(
        {"_id": oid},
        {"$set": {"text": todo.text}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Data tidak ditemukan")

    return {"message": "Berhasil diupdate"}

@app.delete("/todos/{todo_id}")
def delete_todo(todo_id: str):
    oid = validate_object_id(todo_id)

    result = collection.delete_one({"_id": oid})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Data tidak ditemukan")

    return {"message": "Berhasil dihapus"}
