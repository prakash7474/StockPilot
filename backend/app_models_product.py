from sqlalchemy import Column, Integer, String, Text, Boolean, Numeric, Date, ForeignKey, JSON as JSONColumn
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from .app_models import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    sku = Column(String(100), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    track_inventory = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    store = relationship("Store", back_populates="products")
    category = relationship("Category", back_populates="products")
    batches = relationship("ProductBatch", back_populates="product", cascade="all, delete-orphet")
    sale_items = relationship("SaleItem", back_populates="product", cascade="all, delete-orphan")