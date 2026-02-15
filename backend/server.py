from fastapi import FastAPI, APIRouter, HTTPException, Depends, BackgroundTasks, Request, UploadFile, File
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import asyncio
import base64
import re
import hashlib
import hmac
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import jwt, JWTError

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Config
SECRET_KEY = os.environ.get('SECRET_KEY', 'nyx-store-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE = 24
MERCADO_PAGO_TOKEN = os.environ.get('MERCADO_PAGO_ACCESS_TOKEN', '')
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
USE_MOCK_PAYMENT = os.environ.get('USE_MOCK_PAYMENT', 'true').lower() == 'true'
USE_MOCK_EMAIL = os.environ.get('USE_MOCK_EMAIL', 'true').lower() == 'true'

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ─── MODELS ───
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str

class TokenOut(BaseModel):
    access_token: str
    user: UserOut

class ProductCreate(BaseModel):
    name: str
    description: str = ""
    price: float
    image_url: str = ""
    category: str = "geral"
    active: bool = True

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    active: Optional[bool] = None

class ProductOut(BaseModel):
    id: str
    name: str
    slug: str
    description: str
    price: float
    image_url: str
    category: str
    active: bool
    stock_count: int = 0
    created_at: str

class StockItemCreate(BaseModel):
    product_id: str
    codes: List[str]

class OrderCreate(BaseModel):
    product_id: str
    name: str
    email: EmailStr

class OrderOut(BaseModel):
    id: str
    product_id: str
    product_name: str = ""
    name: str
    email: str
    status: str
    delivered_content: str = ""
    payment_id: str = ""
    amount: float = 0
    created_at: str

class PaymentOut(BaseModel):
    id: str
    order_id: str
    status: str
    amount: float
    pix_qr_code: str = ""
    pix_qr_base64: str = ""
    pix_copy_paste: str = ""
    created_at: str

class DashboardStats(BaseModel):
    total_revenue: float
    total_orders: int
    total_products: int
    orders_today: int
    sales_by_day: list
    top_products: list

# ─── HELPERS ───
def slugify(text):
    text = text.lower().strip()
    text = re.sub(r'[àáâãäå]', 'a', text)
    text = re.sub(r'[èéêë]', 'e', text)
    text = re.sub(r'[ìíîï]', 'i', text)
    text = re.sub(r'[òóôõö]', 'o', text)
    text = re.sub(r'[ùúûü]', 'u', text)
    text = re.sub(r'[ç]', 'c', text)
    text = re.sub(r'[^a-z0-9]+', '-', text)
    text = text.strip('-')
    return text

def create_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

async def get_current_user(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token ausente")
    token = auth.split(" ")[1]
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")
    return user

async def get_admin_user(request: Request):
    user = await get_current_user(request)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado")
    return user

def generate_mock_qr_code():
    qr_data = f"00020126580014br.gov.bcb.pix0136{uuid.uuid4()}5204000053039865406100.005802BR5925NyxStore6009SaoPaulo62070503***6304"
    try:
        import qrcode
        from io import BytesIO
        qr = qrcode.QRCode(version=1, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=10, border=2)
        qr.add_data(qr_data)
        qr.make(fit=True)
        img = qr.make_image(fill_color="#7C3AED", back_color="white")
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)
        b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        return qr_data, f"data:image/png;base64,{b64}"
    except Exception:
        return qr_data, ""

async def send_delivery_email(email: str, name: str, product_name: str, content: str):
    if USE_MOCK_EMAIL:
        logger.info(f"[MOCK EMAIL] To: {email}, Product: {product_name}, Content: {content}")
        return
    try:
        import resend
        resend.api_key = RESEND_API_KEY
        html = f"""
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0B0B0F;color:white;padding:40px;border-radius:8px;">
            <h1 style="color:#8B5CF6;">Nyx Store</h1>
            <h2>Olá {name}!</h2>
            <p>Seu produto <strong>{product_name}</strong> foi entregue com sucesso!</p>
            <div style="background:#111118;padding:20px;border-radius:8px;border:1px solid #7C3AED;margin:20px 0;">
                <p style="color:#8B5CF6;font-weight:bold;">Seu produto digital:</p>
                <p style="font-family:monospace;word-break:break-all;">{content}</p>
            </div>
            <p style="color:#888;">Obrigado por comprar na Nyx Store!</p>
        </div>
        """
        await asyncio.to_thread(resend.Emails.send, {
            "from": SENDER_EMAIL,
            "to": [email],
            "subject": f"Nyx Store - Seu produto: {product_name}",
            "html": html
        })
        logger.info(f"Email sent to {email}")
    except Exception as e:
        logger.error(f"Email send failed: {e}")

async def deliver_digital_product(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order or order["status"] == "delivered":
        return
    stock_item = await db.digital_stock.find_one(
        {"product_id": order["product_id"], "delivered": False},
        {"_id": 0}
    )
    if not stock_item:
        logger.warning(f"No stock for product {order['product_id']}")
        await db.orders.update_one({"id": order_id}, {"$set": {"status": "out_of_stock"}})
        return
    await db.digital_stock.update_one(
        {"id": stock_item["id"]},
        {"$set": {"delivered": True, "order_id": order_id}}
    )
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": "delivered", "delivered_content": stock_item["code_or_content"]}}
    )
    product = await db.products.find_one({"id": order["product_id"]}, {"_id": 0})
    product_name = product["name"] if product else "Produto Digital"
    await send_delivery_email(order["email"], order["name"], product_name, stock_item["code_or_content"])
    logger.info(f"Delivered order {order_id}")

# ─── SEED ADMIN ───
@app.on_event("startup")
async def seed_admin():
    admin = await db.users.find_one({"email": "igornarita@gmail.com"}, {"_id": 0})
    if not admin:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "email": "igornarita@gmail.com",
            "password_hash": pwd_context.hash("Igordaigo2021!"),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info("Admin user seeded")
    # Seed sample products if empty
    count = await db.products.count_documents({})
    if count == 0:
        sample_products = [
            {"id": str(uuid.uuid4()), "name": "Windows 11 Pro Key", "slug": "windows-11-pro-key",
             "description": "Chave de ativação original Windows 11 Professional. Ativação vitalícia, suporte oficial Microsoft. Receba sua chave instantaneamente após o pagamento.",
             "price": 89.90, "image_url": "https://images.unsplash.com/photo-1664193585532-586acc2d3ae5?w=600",
             "category": "software", "active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "name": "Office 365 Anual", "slug": "office-365-anual",
             "description": "Licença Microsoft Office 365 por 1 ano completo. Word, Excel, PowerPoint, Outlook e muito mais. Acesso a todos os apps premium.",
             "price": 149.90, "image_url": "https://images.unsplash.com/photo-1669023414162-5bb06bbff0ec?w=600",
             "category": "software", "active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "name": "Steam Gift Card R$50", "slug": "steam-gift-card-r50",
             "description": "Cartão presente Steam no valor de R$50. Use para comprar jogos, DLCs, e itens na Steam Store. Entrega imediata do código.",
             "price": 52.90, "image_url": "https://images.unsplash.com/photo-1537963447914-dbc04b81de27?w=600",
             "category": "games", "active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "name": "Xbox Game Pass 3 Meses", "slug": "xbox-game-pass-3-meses",
             "description": "3 meses de Xbox Game Pass Ultimate. Acesso a centenas de jogos no PC e Xbox. Inclui EA Play e Xbox Live Gold.",
             "price": 119.90, "image_url": "https://images.unsplash.com/photo-1560487697-40f3fc438fd7?w=600",
             "category": "games", "active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "name": "Spotify Premium 6 Meses", "slug": "spotify-premium-6-meses",
             "description": "6 meses de Spotify Premium. Músicas sem anúncio, downloads offline, qualidade máxima de áudio.",
             "price": 99.90, "image_url": "https://images.unsplash.com/photo-1728330458318-70438beffc44?w=600",
             "category": "streaming", "active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "name": "Netflix Premium 1 Mês", "slug": "netflix-premium-1-mes",
             "description": "1 mês de Netflix Premium. Qualidade 4K Ultra HD, 4 telas simultâneas. Entretenimento sem limites.",
             "price": 69.90, "image_url": "https://images.unsplash.com/photo-1688377051459-aebb99b42bff?w=600",
             "category": "streaming", "active": True, "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.products.insert_many(sample_products)
        # Add stock for each product
        for p in sample_products:
            stock_items = []
            for i in range(5):
                stock_items.append({
                    "id": str(uuid.uuid4()),
                    "product_id": p["id"],
                    "code_or_content": f"NYX-{p['slug'].upper()[:8]}-{uuid.uuid4().hex[:12].upper()}",
                    "delivered": False,
                    "order_id": None
                })
            await db.digital_stock.insert_many(stock_items)
        logger.info("Sample products and stock seeded")

# ─── AUTH ROUTES ───
@api_router.post("/auth/register", response_model=TokenOut)
async def register(data: UserCreate):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email já cadastrado")
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id, "name": data.name, "email": data.email,
        "password_hash": pwd_context.hash(data.password),
        "role": "customer", "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    token = create_token({"sub": user_id, "role": "customer"})
    return TokenOut(access_token=token, user=UserOut(id=user_id, name=data.name, email=data.email, role="customer"))

@api_router.post("/auth/login", response_model=TokenOut)
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user or not pwd_context.verify(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")
    token = create_token({"sub": user["id"], "role": user["role"]})
    return TokenOut(access_token=token, user=UserOut(id=user["id"], name=user["name"], email=user["email"], role=user["role"]))

@api_router.get("/auth/me", response_model=UserOut)
async def get_me(user=Depends(get_current_user)):
    return UserOut(id=user["id"], name=user["name"], email=user["email"], role=user["role"])

# ─── PRODUCT ROUTES ───
@api_router.get("/products")
async def list_products(category: Optional[str] = None, active_only: bool = True):
    query = {}
    if active_only:
        query["active"] = True
    if category and category != "todos":
        query["category"] = category
    products = await db.products.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    for p in products:
        stock_count = await db.digital_stock.count_documents({"product_id": p["id"], "delivered": False})
        p["stock_count"] = stock_count
    return products

@api_router.get("/products/{slug}")
async def get_product(slug: str):
    product = await db.products.find_one({"slug": slug}, {"_id": 0})
    if not product:
        product = await db.products.find_one({"id": slug}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    stock_count = await db.digital_stock.count_documents({"product_id": product["id"], "delivered": False})
    product["stock_count"] = stock_count
    return product

# ─── ORDER ROUTES ───
@api_router.post("/orders")
async def create_order(data: OrderCreate):
    product = await db.products.find_one({"id": data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    if not product.get("active"):
        raise HTTPException(status_code=400, detail="Produto indisponível")
    stock_count = await db.digital_stock.count_documents({"product_id": data.product_id, "delivered": False})
    if stock_count == 0:
        raise HTTPException(status_code=400, detail="Produto esgotado")
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id, "product_id": data.product_id, "name": data.name,
        "email": data.email, "status": "pending", "delivered_content": "",
        "payment_id": "", "amount": product["price"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)
    # Create payment
    payment_id = str(uuid.uuid4())
    qr_code, qr_base64 = generate_mock_qr_code()
    payment_doc = {
        "id": payment_id, "order_id": order_id, "mercado_pago_id": f"mp_{uuid.uuid4().hex[:16]}",
        "status": "pending", "amount": product["price"],
        "pix_qr_code": qr_code, "pix_qr_base64": qr_base64, "pix_copy_paste": qr_code,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payments.insert_one(payment_doc)
    await db.orders.update_one({"id": order_id}, {"$set": {"payment_id": payment_id}})
    return {
        "order": {**{k: v for k, v in order_doc.items() if k != "_id"}, "payment_id": payment_id, "product_name": product["name"]},
        "payment": {k: v for k, v in payment_doc.items() if k != "_id"}
    }

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    product = await db.products.find_one({"id": order["product_id"]}, {"_id": 0})
    order["product_name"] = product["name"] if product else ""
    order["product_image"] = product.get("image_url", "") if product else ""
    payment = await db.payments.find_one({"id": order.get("payment_id", "")}, {"_id": 0})
    if payment:
        order["payment"] = payment
    return order

@api_router.get("/orders/by-email/{email}")
async def get_orders_by_email(email: str):
    orders = await db.orders.find({"email": email}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for o in orders:
        product = await db.products.find_one({"id": o["product_id"]}, {"_id": 0})
        o["product_name"] = product["name"] if product else ""
    return orders

@api_router.get("/my-orders")
async def get_my_orders(user=Depends(get_current_user)):
    orders = await db.orders.find({"email": user["email"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for o in orders:
        product = await db.products.find_one({"id": o["product_id"]}, {"_id": 0})
        o["product_name"] = product["name"] if product else ""
    return orders

# ─── PAYMENT ROUTES ───
@api_router.get("/payments/{payment_id}")
async def get_payment(payment_id: str):
    payment = await db.payments.find_one({"id": payment_id}, {"_id": 0})
    if not payment:
        raise HTTPException(status_code=404, detail="Pagamento não encontrado")
    return payment

@api_router.post("/payments/{payment_id}/simulate-approval")
async def simulate_approval(payment_id: str, background_tasks: BackgroundTasks):
    """Mock endpoint to simulate Pix payment approval (development only)"""
    payment = await db.payments.find_one({"id": payment_id}, {"_id": 0})
    if not payment:
        raise HTTPException(status_code=404, detail="Pagamento não encontrado")
    await db.payments.update_one({"id": payment_id}, {"$set": {"status": "approved"}})
    await db.orders.update_one({"id": payment["order_id"]}, {"$set": {"status": "paid"}})
    background_tasks.add_task(deliver_digital_product, payment["order_id"])
    return {"status": "approved", "message": "Pagamento aprovado com sucesso"}

@api_router.post("/webhooks/mercadopago")
async def mercadopago_webhook(request: Request, background_tasks: BackgroundTasks):
    """Webhook handler for Mercado Pago payment notifications"""
    try:
        payload = await request.json()
        logger.info(f"Webhook received: {payload}")
        if payload.get("type") == "payment":
            mp_id = str(payload.get("data", {}).get("id", ""))
            payment = await db.payments.find_one({"mercado_pago_id": mp_id}, {"_id": 0})
            if payment:
                await db.payments.update_one({"id": payment["id"]}, {"$set": {"status": "approved"}})
                await db.orders.update_one({"id": payment["order_id"]}, {"$set": {"status": "paid"}})
                background_tasks.add_task(deliver_digital_product, payment["order_id"])
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "ok"}

# ─── ADMIN ROUTES ───
@api_router.get("/admin/dashboard")
async def admin_dashboard(user=Depends(get_admin_user)):
    total_revenue_cursor = db.orders.find({"status": "delivered"}, {"_id": 0, "amount": 1})
    delivered_orders = await total_revenue_cursor.to_list(10000)
    total_revenue = sum(o.get("amount", 0) for o in delivered_orders)
    total_orders = await db.orders.count_documents({})
    total_products = await db.products.count_documents({})
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    orders_today = await db.orders.count_documents({"created_at": {"$gte": today_start}})
    # Sales by day (last 7 days)
    sales_by_day = []
    for i in range(6, -1, -1):
        day = datetime.now(timezone.utc) - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
        day_end = day.replace(hour=23, minute=59, second=59, microsecond=999999).isoformat()
        day_orders = await db.orders.find(
            {"created_at": {"$gte": day_start, "$lte": day_end}, "status": {"$in": ["paid", "delivered"]}},
            {"_id": 0, "amount": 1}
        ).to_list(10000)
        day_revenue = sum(o.get("amount", 0) for o in day_orders)
        sales_by_day.append({"date": day.strftime("%d/%m"), "revenue": day_revenue, "orders": len(day_orders)})
    # Top products
    pipeline = [
        {"$match": {"status": {"$in": ["paid", "delivered"]}}},
        {"$group": {"_id": "$product_id", "count": {"$sum": 1}, "revenue": {"$sum": "$amount"}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]
    top_agg = await db.orders.aggregate(pipeline).to_list(5)
    top_products = []
    for t in top_agg:
        product = await db.products.find_one({"id": t["_id"]}, {"_id": 0, "name": 1, "image_url": 1})
        if product:
            top_products.append({"name": product["name"], "image_url": product.get("image_url", ""), "sales": t["count"], "revenue": t["revenue"]})
    return DashboardStats(
        total_revenue=total_revenue, total_orders=total_orders, total_products=total_products,
        orders_today=orders_today, sales_by_day=sales_by_day, top_products=top_products
    )

@api_router.get("/admin/products")
async def admin_list_products(user=Depends(get_admin_user)):
    products = await db.products.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    for p in products:
        p["stock_count"] = await db.digital_stock.count_documents({"product_id": p["id"], "delivered": False})
    return products

@api_router.post("/admin/products")
async def admin_create_product(data: ProductCreate, user=Depends(get_admin_user)):
    product_id = str(uuid.uuid4())
    slug = slugify(data.name)
    existing = await db.products.find_one({"slug": slug}, {"_id": 0})
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"
    doc = {
        "id": product_id, "name": data.name, "slug": slug,
        "description": data.description, "price": data.price,
        "image_url": data.image_url, "category": data.category,
        "active": data.active, "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

@api_router.put("/admin/products/{product_id}")
async def admin_update_product(product_id: str, data: ProductUpdate, user=Depends(get_admin_user)):
    update_data = {k: v for k, v in data.model_dump(exclude_none=True).items()}
    if "name" in update_data:
        update_data["slug"] = slugify(update_data["name"])
    if not update_data:
        raise HTTPException(status_code=400, detail="Nada para atualizar")
    await db.products.update_one({"id": product_id}, {"$set": update_data})
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return product

@api_router.delete("/admin/products/{product_id}")
async def admin_delete_product(product_id: str, user=Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    await db.digital_stock.delete_many({"product_id": product_id})
    return {"message": "Produto excluído"}

@api_router.get("/admin/stock/{product_id}")
async def admin_get_stock(product_id: str, user=Depends(get_admin_user)):
    items = await db.digital_stock.find({"product_id": product_id}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/admin/stock")
async def admin_add_stock(data: StockItemCreate, user=Depends(get_admin_user)):
    product = await db.products.find_one({"id": data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    items = []
    for code in data.codes:
        items.append({
            "id": str(uuid.uuid4()), "product_id": data.product_id,
            "code_or_content": code.strip(), "delivered": False, "order_id": None
        })
    if items:
        await db.digital_stock.insert_many(items)
    return {"message": f"{len(items)} itens adicionados ao estoque", "count": len(items)}

@api_router.get("/admin/orders")
async def admin_list_orders(status: Optional[str] = None, user=Depends(get_admin_user)):
    query = {}
    if status and status != "todos":
        query["status"] = status
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    for o in orders:
        product = await db.products.find_one({"id": o["product_id"]}, {"_id": 0, "name": 1})
        o["product_name"] = product["name"] if product else ""
    return orders

@api_router.get("/categories")
async def list_categories():
    products = await db.products.find({"active": True}, {"_id": 0, "category": 1}).to_list(1000)
    cats = list(set(p["category"] for p in products if p.get("category")))
    return sorted(cats)

# ─── INCLUDE ROUTER + MIDDLEWARE ───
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
