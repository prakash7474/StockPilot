from sqlalchemy import Column, Integer, String, Date, Numeric, ForeignKey, String as StringType
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from .app_models import Base


class ProductBatch(Base):
    __tablename__ = "product_batches"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    batch_number = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    manufacture_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    cost_price = Column(Numeric(10, 2), nullable=True)
    status = Column(String(50), default="active", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    product = relationship("Product", back_populates="batches")
    stock_movements = relationship("StockMovement", back_populates="batch", cascade="all, delete-orphan")
    supplier = relationship("Supplier", back_populates="product_batches", cascade="all, delete-orphan")