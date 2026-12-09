from motor.motor_asyncio import AsyncIOMotorClient
from config.settings import settings

class ConnectDB:
    client: AsyncIOMotorClient | None = None
    db = None

    @classmethod
    async def connect(cls):
        if not settings.MONGO_URL or not settings.MONGO_DB:
            raise RuntimeError(
                "MONGO_URL / MONGO_DB set nahi hain. server/.env file banao "
                "(server/.env.example ko copy karke) aur apni MongoDB details bharo."
            )
        cls.client = AsyncIOMotorClient(settings.MONGO_URL, serverSelectionTimeoutMS=5000)
        try:
            # Actually verify the connection works right away, instead of
            # discovering it only when the first real request comes in.
            await cls.client.admin.command("ping")
        except Exception as e:
            raise RuntimeError(
                f"MongoDB se connect nahi ho paaya (MONGO_URL='{settings.MONGO_URL}'). "
                f"Check karo ki MongoDB chal raha hai aur URL sahi hai. Original error: {e}"
            ) from e
        cls.db = cls.client[settings.MONGO_DB]
        print("✅ MongoDB connected")

    @classmethod
    async def close(cls):
        if cls.client:
            cls.client.close()
            print("❌ MongoDB connection closed")

    @classmethod
    def get_collection(cls, name: str):
        if cls.db:
            return cls.db[name]
        raise Exception("Database not connected")
