import traceback
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from database.connection import ConnectDB
from routes.userRoutes import router
from config.settings import settings

app = FastAPI()

origins = [
    settings.Client_URL
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(router, prefix="/users")


# Har unhandled exception ka poora traceback console me print karo, taaki
# generic "500 Internal Server Error" ki asli wajah pata chal sake.
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    print(f"\n❌ Unhandled error on {request.method} {request.url.path}:")
    traceback.print_exc()
    detail = str(exc) if not settings.is_production else "Internal Server Error"
    return JSONResponse(status_code=500, content={"detail": detail})


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.on_event("startup")
async def startup_event():
    missing = [
        name for name, val in [
            ("SECRET_KEY", settings.SECRET_KEY),
            ("ALGORITHM", settings.ALGORITHM),
            ("MONGO_URL", settings.MONGO_URL),
            ("MONGO_DB", settings.MONGO_DB),
        ] if not val
    ]
    if missing:
        raise RuntimeError(
            f"server/.env mein ye variables missing hain: {', '.join(missing)}. "
            f"server/.env.example ko copy karke server/.env banao aur values bharo."
        )
    await ConnectDB.connect()


@app.on_event("shutdown")
async def shutdown_event():
    await ConnectDB.close()