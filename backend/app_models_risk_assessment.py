from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from .app_models import Base


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=False)
    assessment_date = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    expiry_risk_score = Column(Numeric(5, 2), nullable=True, default=0)
    slow_moving_score = Column(Numeric(5, 2), nullable=True, default=0)
    overstock_risk = Column(Numeric(5, 2), nullable=True, default=0)
    overall_risk_score = Column(Numeric(5, 2), nullable=True, default=0)
    
    recommended_action = Column(String(100), nullable=True)
    discount_percentage = Column(Numeric(5, 2), nullable=True)
    
    status = Column(String(50), default="active", nullable=False)
    notes = Column(Text, nullable=True)

    product = relationship("Product", back_populates="risk_assessments")
    store = relationship("Store", back_populates="risk_assessments")