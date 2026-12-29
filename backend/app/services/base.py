from abc import ABC, abstractmethod
from datetime import date

class DataError(Exception):
    def __init__(self, status: int, message: str):
        self.status, self.message = status, message

class AdsService(ABC):
    @abstractmethod
    def businesses(self) -> list[dict]: ...
    @abstractmethod
    def accounts(self, business_id: str) -> list[dict]: ...
    @abstractmethod
    def campaigns(self, account_id: str) -> list[dict]: ...
    @abstractmethod
    def insights(self, campaign_id: str, since: date, until: date) -> list[dict]: ...