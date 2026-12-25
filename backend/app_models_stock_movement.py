from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Numeric
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from .app_models import Base


class StockMovement(Base):
    __tablename__ = "stock_movements"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("product_batches.id"), nullable=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=False)
    movement_type = Column(String(50), nullable=False)  # incoming, outgoing, adjustment, sale
    quantity = Column(Integer, nullable=False)
    reference_type = Column(String(50), nullable=True)  # purchase_order, sale, adjustment
    reference_id = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    batch = relationship("ProductBatch", back_populates="stock_movements")
    product = relationship("Product")
    store = relationship("Store")