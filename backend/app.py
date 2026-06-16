from fastapi import FastAPI, Request, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pathlib import Path
import uuid
import zipfile
import os
import re
from dotenv import load_dotenv
import joblib
from sqlalchemy import create_engine, Column, Integer, String, Text
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

# ----------------- DATABASE SETUP -----------------
DATABASE_URL = "sqlite:///./data.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True)
    password = Column(String)

class Task(Base):
    __tablename__ = "tasks"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String)
    content = Column(Text)

Base.metadata.create_all(bind=engine)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ----------------- INITIALIZE FASTAPI -----------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GENERATED_DIR = Path("generated_projects")
GENERATED_DIR.mkdir(exist_ok=True)

# ----------------- MULTI-PAGE ML GENERATE ROUTE -----------------
@app.post("/generate/")
async def generate_project(request: Request):
    try:
        data = await request.json()
        description = data.get("description", "").strip()

        if not description:
            return JSONResponse({"error": "Missing project description"}, status_code=400)

        # 1. Load ML weights
        if not os.path.exists("website_model.pkl"):
            return JSONResponse({
                "error": "ML model file website_model.pkl not found. Run train_model.py first!"
            }, status_code=500)
        
        model = joblib.load("website_model.pkl")

        # 2. Predict Category Folder Name
        prediction = model.predict([description])[0]
        print(f"[ML INFERENCE] Prompt: '{description}' ---> Target Predicted Folder: '{prediction}'")

        # 3. Locate Template Folder Structure
        template_dir = Path("templates") / prediction

        # Safety Fallback: If folder doesn't exist, try to use book-store or fallback to first available
        if not template_dir.exists() or not template_dir.is_dir():
            print(f"[WARNING] templates/{prediction}/ folder missing! Attempting default structural fallback...")
            available_templates = [d.name for d in Path("templates").iterdir() if d.is_dir()]
            if "book-store" in available_templates:
                prediction = "book-store"
            elif available_templates:
                prediction = available_templates[0]
            else:
                return JSONResponse({"error": "No template directories found inside templates/ folder!"}, status_code=500)
            
            template_dir = Path("templates") / prediction

        # 4. Extract Dynamic Business Name Context
        business_name = "My Dynamic Workspace"
        match = re.search(r'(?:for|named|called)\s+([^,.\n]+)', description, re.IGNORECASE)
        if match:
            business_name = match.group(1).strip().title()
        elif len(description.split()) <= 3:
            business_name = description.title()

        # 5. Compile Project Structure Tracking
        project_id = str(uuid.uuid4())[:10]
        project_folder = GENERATED_DIR / project_id
        project_folder.mkdir(parents=True, exist_ok=True)

        # Get all files inside the source template folder (HTML, CSS, JS, etc.)
        template_files = list(template_dir.rglob("*"))
        valid_file_copied = False

        for file_path in template_files:
            if file_path.is_file():
                # Compute local relative destination path
                relative_path = file_path.relative_to(template_dir)
                target_file_path = project_folder / relative_path
                target_file_path.parent.mkdir(parents=True, exist_ok=True)
                
                # If it's an HTML file, process placeholders dynamically
                if file_path.suffix.lower() == ".html":
                    template_content = file_path.read_text(encoding="utf-8")
                    
                    # Core String Substitutions
                    final_html = template_content.replace("{{business_name}}", business_name)
                    
                    # Base tag helps handle multiple static pages seamlessly inside frame previews
                    base_tag = f'<base href="/generated_projects/{project_id}/" />'
                    if "<head>" in final_html:
                        final_html = final_html.replace("<head>", f"<head>\n    {base_tag}")
                    else:
                        final_html = f"{base_tag}\n" + final_html
                        
                    target_file_path.write_text(final_html, encoding="utf-8")
                    valid_file_copied = True
                else:
                    # Non-HTML files (images, CSS assets) copy directly
                    import shutil
                    shutil.copy2(file_path, target_file_path)

        if not valid_file_copied:
            return JSONResponse({"error": f"No structural layouts found in templates/{prediction}"}, status_code=500)

        # Ensure index_preview tracking works seamlessly
        if (project_folder / "index.html").exists():
            index_content = (project_folder / "index.html").read_text(encoding="utf-8")
            (project_folder / "index_preview.html").write_text(index_content, encoding="utf-8")
        else:
            # Fallback: mirror the first available generated HTML file to index.html
            all_generated_html = list(project_folder.glob("*.html"))
            if all_generated_html:
                fallback_content = all_generated_html[0].read_text(encoding="utf-8")
                (project_folder / "index.html").write_text(fallback_content, encoding="utf-8")
                (project_folder / "index_preview.html").write_text(fallback_content, encoding="utf-8")

        # 6. Package structural files into zip asset download
        zip_path = GENERATED_DIR / f"{project_id}.zip"
        with zipfile.ZipFile(zip_path, "w") as zipf:
            for file in project_folder.rglob("*"):
                if file.is_file():
                    zipf.write(file, file.relative_to(GENERATED_DIR))

        return JSONResponse({
            "project_id": project_id,
            "category": prediction,
            "message": f"Successfully built dynamic multi-page {prediction} application."
        })

    except Exception as e:
        import traceback
        print("[CRITICAL RUNTIME ERROR]")
        print(traceback.format_exc())
        return JSONResponse({"error": str(e)}, status_code=500)

# ----------------- COMPATIBILITY BACKEND ROUTINGS -----------------
@app.post("/api/signup")
async def signup(username: str = Form(...), password: str = Form(...)):
    db = SessionLocal()
    if db.query(User).filter(User.username == username).first():
        db.close()
        return {"success": False, "message": "Username already exists"}
    new_user = User(username=username, password=password)
    db.add(new_user)
    db.commit()
    db.close()
    return {"success": True, "message": "Signup successful!"}

@app.post("/api/login")
async def login(username: str = Form(...), password: str = Form(...)):
    db = SessionLocal()
    user = db.query(User).filter(User.username == username, User.password == password).first()
    db.close()
    if user:
        return {"success": True, "message": "Login successful!"}
    return {"success": False, "message": "Invalid credentials"}

@app.get("/api/tasks/{username}")
async def get_tasks(username: str):
    db = SessionLocal()
    tasks = db.query(Task).filter(Task.username == username).all()
    db.close()
    return [{"id": t.id, "content": t.content} for t in tasks]

@app.post("/api/tasks")
async def add_task(username: str = Form(...), content: str = Form(...)):
    db = SessionLocal()
    task = Task(username=username, content=content)
    db.add(task)
    db.commit()
    db.close()
    return {"success": True, "message": "Task added"}

@app.delete("/api/tasks/{task_id}")
async def delete_task(task_id: int):
    db = SessionLocal()
    task = db.query(Task).filter(Task.id == task_id).first()
    if task:
        db.delete(task)
        db.commit()
    db.close()
    return {"success": True, "message": "Task deleted"}

@app.get("/download/{project_id}.zip")
async def download_zip(project_id: str):
    zip_path = GENERATED_DIR / f"{project_id}.zip"
    if not zip_path.exists():
        return JSONResponse({"error": "File not found"}, status_code=404)
    return FileResponse(zip_path, media_type="application/zip", filename=f"{project_id}.zip")

@app.get("/generated_projects/{project_id}/{filename:path}")
async def get_generated_file(project_id: str, filename: str):
    file_path = GENERATED_DIR / project_id / filename
    if not file_path.exists():
        return JSONResponse({"error": "File not found"}, status_code=404)
    
    if filename.endswith(".html"):
        media_type = "text/html"
    elif filename.endswith(".css"):
        media_type = "text/css"
    elif filename.endswith(".js"):
        media_type = "application/javascript"
    else:
        media_type = "application/octet-stream"
    return FileResponse(file_path, media_type=media_type)