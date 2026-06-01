from functools import lru_cache

from pydantic import Field, PostgresDsn, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Inventory & Order Management API"
    environment: str = Field(default="development")
    debug: bool = Field(default=False)

    
    cors_origins: str = Field(default="http://localhost:5173,http://localhost:3000")

    database_url: PostgresDsn

    
    db_echo: bool = Field(default=False)

    @field_validator("database_url", mode="before")
    @classmethod
    def force_async_driver(cls, value: str) -> str:
        
        if isinstance(value, str) and value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+asyncpg://", 1)
        return value

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
