from fastapi import FastAPI,HTTPException,status
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
app=FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
class TaskCreate(BaseModel):
    title:str
    priority:str="medium"

class TaskUpdate(BaseModel):
    title:str |None=None
    completed:bool |None=None
    priority:str |None=None
class TaskOut(BaseModel):
    id:int
    title:str
    priority:str
    completed:bool

tasks:list[dict]=[]
next_id:int =1
@app.get("/tasks",response_model=list[TaskOut])
def get_tasks():
    return tasks
@app.post("/tasks",response_model=TaskOut,status_code=status.HTTP_201_CREATED)
def create_task(task:TaskCreate):
    global next_id
    new_task={
        "id":next_id,
        "title":task.title,
        "priority":task.priority,
        "completed":False
    }
    tasks.append(new_task)
    next_id +=1
    return new_task

@app.put("/tasks/{task_id}",response_model=TaskOut)
def replace_task(task_id:int,update:TaskUpdate):
    for task in tasks:
        if task["id"]==task_id:
            if update.title is not None:
                task["title"]=update.title
            if update.priority is not None:
                task["priority"]=update.priority
            if update.completed is not None:
                task["completed"]=update.completed
            return task
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="task not found"
    )
@app.delete("/tasks/{task_id}",status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id:int):
    for index,task in enumerate(tasks):
        if task["id"]==task_id:
            tasks.pop(index)
            return None
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="task  not found"
    )    