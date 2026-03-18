"""
Application configuration — reads from environment variables.
Copy .env.example to .env and fill in your values.
"""
import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/dll_pricing_engine")

    # AWS Bedrock (Claude Sonnet 4)
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    AWS_ACCESS_KEY_ID: str = os.getenv("AWS_ACCESS_KEY_ID", "")
    AWS_SECRET_ACCESS_KEY: str = os.getenv("AWS_SECRET_ACCESS_KEY", "")
    BEDROCK_MODEL_ID: str = "us.anthropic.claude-sonnet-4-20250514-v1:0"

    # Demo mode: uses OpenAI proxy instead of Bedrock when True
    DEMO_MODE: bool = os.getenv("DEMO_MODE", "true").lower() == "true"
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    DEMO_MODEL: str = "gpt-4.1-mini"

    # HITL thresholds
    HITL_HARD_THRESHOLD: int = 70
    HITL_SOFT_THRESHOLD: int = 85

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
