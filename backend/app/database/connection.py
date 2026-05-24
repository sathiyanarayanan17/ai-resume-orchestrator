"""MongoDB async connection management."""
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import get_settings

db_client: AsyncIOMotorClient = None


async def connect_db():
    global db_client
    settings = get_settings()
    db_client = AsyncIOMotorClient(settings.mongodb_url)


async def close_db():
    global db_client
    if db_client:
        db_client.close()


def get_database():
    settings = get_settings()
    return db_client[settings.database_name]
