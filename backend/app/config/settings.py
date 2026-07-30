try:
    from pydantic import BaseSettings
except ImportError:
    import importlib
    BaseSettings = importlib.import_module("pydantic_settings").BaseSettings
class Settings(BaseSettings):
    APP_NAME: str
    DEBUG: bool
    HOST: str
    PORT: int
    SECRET_KEY: str
    ALGORITHM: str
    MYSQL_HOST: str
    MYSQL_PORT: int
    MYSQL_USER: str
    MYSQL_PASSWORD: str
    MYSQL_DATABASE: str
    MONGODB_URL: str
    MONGODB_DATABASE: str
    class Config:
        env_file = ".env"
settings = Settings()