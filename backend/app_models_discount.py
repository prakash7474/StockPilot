from sqlalchemy import Column, Integer, String, Text, Numeric, Date, Boolean, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from .app_models import Base


class Discount(Base):
    __tablename__ = "discounts"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(100), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    percentage = Column(Numeric(5, 2), nullable=False)
    minimum_quantity = Column(Integer, default=1, nullable=False)
    maximum_quantity = Column(Integer, nullable=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)