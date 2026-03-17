from fastapi import FastAPI, APIRouter, HTTPException, Request, UploadFile, File
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import base64
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ─── Pydantic Models ───

class BalloonOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    size: str
    price: float
    image_url: str
    colors: List[str]
    helium_option: bool
    height_floor_weight: str
    height_table_weight: str
    category: str

class BundleOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    description: str
    price: float
    image_url: str
    includes: List[str]
    customization: Dict

class WeightOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    price: float
    image_url: str

class RibbonOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    price: float
    image_url: str

class CartItemAdd(BaseModel):
    session_id: str
    product_id: str
    product_type: str  # balloon, bundle, weight, ribbon
    product_name: str
    quantity: int = 1
    price: float
    options: Optional[Dict] = None

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    session_id: str
    product_id: str
    product_type: str
    product_name: str
    quantity: int
    price: float
    options: Optional[Dict] = None

class OrderCreate(BaseModel):
    session_id: str
    customer_name: str
    phone: str
    email: str
    order_type: str  # pickup or delivery
    delivery_address: Optional[str] = None
    pickup_date: str
    pickup_time: str
    special_instructions: Optional[str] = None

class OrderOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    customer_name: str
    phone: str
    email: str
    order_type: str
    delivery_address: Optional[str] = None
    pickup_date: str
    pickup_time: str
    special_instructions: Optional[str] = None
    items: List[Dict]
    subtotal: float
    delivery_fee: float
    total: float
    status: str
    payment_status: str
    created_at: str

class ContactMessage(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    message: str

class GalleryImageOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    category: str
    image_data: str
    created_at: str

class CheckoutRequest(BaseModel):
    order_id: str
    origin_url: str

# ─── Seed Data ───

BALLOON_SIZES = ["11 inch", "14 inch", "18 inch", "24 inch", "36 inch"]
BALLOON_COLORS = ["Red", "Blue", "Green", "Yellow", "Pink", "Purple", "Orange", "White", "Gold", "Silver", "Black"]
BALLOON_CATEGORIES = ["Standard", "Foil", "Latex", "Number", "Letter", "Character", "Heart", "Star"]
BALLOON_IMAGES = [
    "https://images.unsplash.com/photo-1530104091755-015d31dfa0b9?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1562618411-c8b04af7b21a?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400&h=400&fit=crop",
]

async def seed_data():
    balloon_count = await db.balloons.count_documents({})
    if balloon_count == 0:
        logger.info("Seeding 200 balloons...")
        balloons = []
        for i in range(1, 201):
            size = BALLOON_SIZES[i % len(BALLOON_SIZES)]
            cat = BALLOON_CATEGORIES[i % len(BALLOON_CATEGORIES)]
            base_price = round(2.0 + (i % 10) * 1.5, 2)
            balloons.append({
                "id": str(uuid.uuid4()),
                "name": f"Balloon {i}",
                "size": size,
                "price": base_price,
                "image_url": BALLOON_IMAGES[i % len(BALLOON_IMAGES)],
                "colors": BALLOON_COLORS[:5 + (i % 6)],
                "helium_option": True,
                "height_floor_weight": f"{48 + (i % 24)} inches",
                "height_table_weight": f"{30 + (i % 18)} inches",
                "category": cat,
            })
        await db.balloons.insert_many(balloons)

    bundle_count = await db.bundles.count_documents({})
    if bundle_count == 0:
        logger.info("Seeding bundles...")
        bundles = [
            {
                "id": str(uuid.uuid4()), "name": "Birthday Bundle",
                "description": "The perfect birthday celebration package with a mix of colorful balloons and a number balloon.",
                "price": 34.99,
                "image_url": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop",
                "includes": ["6 Latex Balloons", "1 Number Foil Balloon", "Ribbon", "Weight"],
                "customization": {"colors": BALLOON_COLORS, "numbers": list(range(0, 10)), "ribbon_colors": ["Red", "Blue", "Gold", "Pink", "Green"]}
            },
            {
                "id": str(uuid.uuid4()), "name": "Graduation Bundle",
                "description": "Celebrate the graduate with an elegant balloon arrangement in school colors.",
                "price": 44.99,
                "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&h=400&fit=crop",
                "includes": ["8 Latex Balloons", "2 Star Foil Balloons", "Ribbon", "Weight", "Grad Cap Balloon"],
                "customization": {"colors": BALLOON_COLORS, "ribbon_colors": ["Gold", "Silver", "Black", "White", "Blue"]}
            },
            {
                "id": str(uuid.uuid4()), "name": "Baby Shower Bundle",
                "description": "Welcome the new arrival with this sweet balloon bundle in soft pastels.",
                "price": 39.99,
                "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop",
                "includes": ["8 Latex Balloons", "1 Heart Foil Balloon", "1 Letter Balloon (Boy/Girl)", "Ribbon", "Weight"],
                "customization": {"colors": ["Pink", "Blue", "White", "Gold", "Mint", "Lavender"], "ribbon_colors": ["Pink", "Blue", "White", "Gold"]}
            },
            {
                "id": str(uuid.uuid4()), "name": "Celebration Bundle",
                "description": "A versatile party balloon bundle perfect for any occasion and celebration.",
                "price": 29.99,
                "image_url": "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&h=400&fit=crop",
                "includes": ["10 Latex Balloons", "Assorted Colors", "Ribbon", "Weight"],
                "customization": {"colors": BALLOON_COLORS, "ribbon_colors": ["Red", "Blue", "Gold", "Pink", "Green", "Purple"]}
            },
        ]
        await db.bundles.insert_many(bundles)

    weight_count = await db.weights.count_documents({})
    if weight_count == 0:
        logger.info("Seeding 20 weights...")
        weights = []
        for i in range(1, 21):
            weights.append({
                "id": str(uuid.uuid4()),
                "name": f"Weight {i}",
                "price": round(1.5 + (i % 5) * 0.5, 2),
                "image_url": "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=200&h=200&fit=crop",
            })
        await db.weights.insert_many(weights)

    ribbon_count = await db.ribbons.count_documents({})
    if ribbon_count == 0:
        logger.info("Seeding 20 ribbons...")
        ribbons = []
        for i in range(1, 21):
            ribbons.append({
                "id": str(uuid.uuid4()),
                "name": f"Ribbon {i}",
                "price": 0.0,
                "image_url": "https://images.unsplash.com/photo-1535551393484-1a1907f51759?w=200&h=200&fit=crop",
            })
        await db.ribbons.insert_many(ribbons)

    logger.info("Seed data check complete.")

@app.on_event("startup")
async def startup():
    await seed_data()

# ─── Balloon Endpoints ───

@api_router.get("/balloons")
async def get_balloons(page: int = 1, limit: int = 20, category: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["category"] = category
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    skip = (page - 1) * limit
    total = await db.balloons.count_documents(query)
    items = await db.balloons.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    return {"items": items, "total": total, "page": page, "pages": (total + limit - 1) // limit}

@api_router.get("/balloons/{balloon_id}")
async def get_balloon(balloon_id: str):
    b = await db.balloons.find_one({"id": balloon_id}, {"_id": 0})
    if not b:
        raise HTTPException(404, "Balloon not found")
    return b

# ─── Bundle Endpoints ───

@api_router.get("/bundles", response_model=List[BundleOut])
async def get_bundles():
    return await db.bundles.find({}, {"_id": 0}).to_list(100)

# ─── Weight Endpoints ───

@api_router.get("/weights", response_model=List[WeightOut])
async def get_weights():
    return await db.weights.find({}, {"_id": 0}).to_list(100)

# ─── Ribbon Endpoints ───

@api_router.get("/ribbons", response_model=List[RibbonOut])
async def get_ribbons():
    return await db.ribbons.find({}, {"_id": 0}).to_list(100)

# ─── Cart Endpoints ───

@api_router.post("/cart", response_model=CartItemOut)
async def add_to_cart(item: CartItemAdd):
    existing = await db.cart_items.find_one(
        {"session_id": item.session_id, "product_id": item.product_id, "product_type": item.product_type},
        {"_id": 0}
    )
    if existing:
        new_qty = existing["quantity"] + item.quantity
        await db.cart_items.update_one(
            {"id": existing["id"]},
            {"$set": {"quantity": new_qty}}
        )
        existing["quantity"] = new_qty
        return CartItemOut(**existing)
    doc = {
        "id": str(uuid.uuid4()),
        **item.model_dump()
    }
    await db.cart_items.insert_one(doc)
    result = await db.cart_items.find_one({"id": doc["id"]}, {"_id": 0})
    return CartItemOut(**result)

@api_router.get("/cart/{session_id}", response_model=List[CartItemOut])
async def get_cart(session_id: str):
    items = await db.cart_items.find({"session_id": session_id}, {"_id": 0}).to_list(500)
    return [CartItemOut(**i) for i in items]

@api_router.put("/cart/{item_id}")
async def update_cart_item(item_id: str, update: CartItemUpdate):
    if update.quantity <= 0:
        await db.cart_items.delete_one({"id": item_id})
        return {"message": "Item removed"}
    await db.cart_items.update_one({"id": item_id}, {"$set": {"quantity": update.quantity}})
    updated = await db.cart_items.find_one({"id": item_id}, {"_id": 0})
    if not updated:
        raise HTTPException(404, "Item not found")
    return CartItemOut(**updated)

@api_router.delete("/cart/{item_id}")
async def delete_cart_item(item_id: str):
    await db.cart_items.delete_one({"id": item_id})
    return {"message": "Item removed"}

@api_router.delete("/cart/session/{session_id}")
async def clear_cart(session_id: str):
    await db.cart_items.delete_many({"session_id": session_id})
    return {"message": "Cart cleared"}

# ─── Order Endpoints ───

DELIVERY_FEE = 5.99

@api_router.post("/orders")
async def create_order(order: OrderCreate):
    cart_items = await db.cart_items.find({"session_id": order.session_id}, {"_id": 0}).to_list(500)
    if not cart_items:
        raise HTTPException(400, "Cart is empty")
    subtotal = sum(item["price"] * item["quantity"] for item in cart_items)
    delivery_fee = DELIVERY_FEE if order.order_type == "delivery" else 0.0
    if order.order_type == "delivery" and subtotal < 25.0:
        raise HTTPException(400, "Minimum order for delivery is $25")
    total = round(subtotal + delivery_fee, 2)
    order_doc = {
        "id": str(uuid.uuid4()),
        "customer_name": order.customer_name,
        "phone": order.phone,
        "email": order.email,
        "order_type": order.order_type,
        "delivery_address": order.delivery_address,
        "pickup_date": order.pickup_date,
        "pickup_time": order.pickup_time,
        "special_instructions": order.special_instructions,
        "items": cart_items,
        "subtotal": subtotal,
        "delivery_fee": delivery_fee,
        "total": total,
        "status": "pending",
        "payment_status": "unpaid",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.orders.insert_one(order_doc)
    return {k: v for k, v in order_doc.items() if k != "_id"}

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(404, "Order not found")
    return order

# ─── Stripe Checkout ───

@api_router.post("/checkout/session")
async def create_checkout_session(req: CheckoutRequest, http_request: Request):
    order = await db.orders.find_one({"id": req.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(404, "Order not found")
    
    api_key = os.environ.get("STRIPE_API_KEY")
    if not api_key:
        raise HTTPException(500, "Stripe not configured")
    
    origin = req.origin_url.rstrip("/")
    success_url = f"{origin}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/checkout"
    
    host_url = str(http_request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    checkout_req = CheckoutSessionRequest(
        amount=float(order["total"]),
        currency="cad",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"order_id": req.order_id, "customer_email": order["email"]}
    )
    session = await stripe_checkout.create_checkout_session(checkout_req)
    
    # Create payment transaction record
    tx = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "order_id": req.order_id,
        "amount": float(order["total"]),
        "currency": "cad",
        "payment_status": "initiated",
        "metadata": {"order_id": req.order_id, "customer_email": order["email"]},
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.payment_transactions.insert_one(tx)
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, http_request: Request):
    api_key = os.environ.get("STRIPE_API_KEY")
    host_url = str(http_request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    status = await stripe_checkout.get_checkout_status(session_id)
    
    tx = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if tx and tx.get("payment_status") != "paid":
        new_status = status.payment_status
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": new_status, "status": status.status}}
        )
        if new_status == "paid":
            order_id = tx.get("order_id") or (status.metadata or {}).get("order_id")
            if order_id:
                await db.orders.update_one(
                    {"id": order_id},
                    {"$set": {"payment_status": "paid", "status": "confirmed"}}
                )
                # Clear cart for this order
                order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    
    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency,
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    api_key = os.environ.get("STRIPE_API_KEY")
    host_url = str(request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    try:
        event = await stripe_checkout.handle_webhook(body, sig)
        if event.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": event.session_id},
                {"$set": {"payment_status": "paid", "status": event.event_type}}
            )
            order_id = (event.metadata or {}).get("order_id")
            if order_id:
                await db.orders.update_one(
                    {"id": order_id},
                    {"$set": {"payment_status": "paid", "status": "confirmed"}}
                )
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error"}

# ─── Gallery Endpoints ───

@api_router.get("/gallery")
async def get_gallery(category: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["category"] = category
    images = await db.gallery_images.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return images

@api_router.post("/gallery/upload")
async def upload_gallery_image(file: UploadFile = File(...), title: str = "Untitled", category: str = "General"):
    contents = await file.read()
    b64 = base64.b64encode(contents).decode("utf-8")
    mime = file.content_type or "image/jpeg"
    doc = {
        "id": str(uuid.uuid4()),
        "title": title,
        "category": category,
        "image_data": f"data:{mime};base64,{b64}",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.gallery_images.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

@api_router.delete("/gallery/{image_id}")
async def delete_gallery_image(image_id: str):
    result = await db.gallery_images.delete_one({"id": image_id})
    if result.deleted_count == 0:
        raise HTTPException(404, "Image not found")
    return {"message": "Image deleted"}

# ─── Contact Endpoints ───

@api_router.post("/contact")
async def submit_contact(msg: ContactMessage):
    doc = {
        "id": str(uuid.uuid4()),
        **msg.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.contact_messages.insert_one(doc)
    return {"message": "Thank you! We'll get back to you soon.", "id": doc["id"]}

# ─── Categories ───

@api_router.get("/categories")
async def get_categories():
    return {"categories": BALLOON_CATEGORIES}

# ─── Include router & middleware ───

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
