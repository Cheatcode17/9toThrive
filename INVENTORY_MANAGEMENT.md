# Inventory Management System

The inventory management system tracks product stock levels, triggers alerts for low/out-of-stock items, and sends email notifications to administrators.

## Features

### 1. **Stock Tracking**
- Automatic stock decrement when orders are placed
- Manual stock adjustment (increment/decrement) for admin users
- Real-time stock status display on product pages

### 2. **Low Stock Alerts**
- Automatic alerts when products fall below minimum threshold (default: 5 units)
- Out-of-stock alerts when inventory reaches 0
- Back-in-stock alerts when restocked items return to availability

### 3. **Email Notifications**
- Admin receives email notifications for critical inventory events
- Alerts include product name, current stock level, and alert type
- Configurable via `VITE_ADMIN_EMAIL` environment variable

### 4. **Inventory Dashboard**
- Real-time inventory overview with KPI cards
- Active alerts management interface
- Alert resolution and dismissal options
- Inventory status summary (in stock, low stock, out of stock)

## Database Schema

### Product Model (Updated)
```prisma
model Product {
  id                  String              @id @default(cuid())
  externalId          String?             @unique
  name                String
  description         String?
  price               Float
  originalPrice       Float?
  image               String?
  category            String?
  badge               String?
  badgeText           String?
  stock               Int?
  minStockThreshold   Int?                @default(5)
  reviews             Review[]
  wishlistItems       WishlistItem[]
  inventoryAlerts     InventoryAlert[]
  createdAt           DateTime            @default(now())
}
```

### InventoryAlert Model (New)
```prisma
model InventoryAlert {
  id          String      @id @default(cuid())
  product     Product     @relation(fields: [productId], references: [id])
  productId   String
  type        String      @default("low_stock")  // low_stock, out_of_stock, back_in_stock
  severity    String      @default("warning")    // info, warning, critical
  resolved    Boolean     @default(false)
  createdAt   DateTime    @default(now())
  resolvedAt  DateTime?
}
```

## API Endpoints

All inventory endpoints require authentication (Bearer token in Authorization header).

### Get Inventory Status
```
GET /api/inventory/status
Response:
{
  total: number,
  inStock: number,
  lowStock: number,
  outOfStock: number,
  activeAlerts: InventoryAlert[]
}
```

### Check Product Stock
```
GET /api/inventory/product/:productId
Response:
{
  productId: string,
  lowStock: boolean,
  outOfStock: boolean,
  status: "in_stock" | "low_stock" | "out_of_stock"
}
```

### Get Active Alerts
```
GET /api/inventory/alerts
Response:
{
  alerts: InventoryAlert[]
}
```

### Decrement Stock
```
POST /api/inventory/product/:productId/decrement
Body: { quantity: number }  // default 1
Response:
{
  product: Product,
  message: string
}
```

### Increment Stock
```
POST /api/inventory/product/:productId/increment
Body: { quantity: number }  // default 1
Response:
{
  product: Product,
  message: string
}
```

### Resolve Alert
```
POST /api/inventory/alert/resolve/:alertId
Response:
{
  alert: InventoryAlert,
  message: string
}
```

## Backend Implementation

### inventory.js
Core inventory management utility with functions:
- `isLowStock(productId)` - Check if product is below threshold
- `isOutOfStock(productId)` - Check if product has no stock
- `decrementStock(productId, quantity)` - Reduce stock after order
- `incrementStock(productId, quantity)` - Increase stock (returns/adjustments)
- `createAlert(productId, type, severity, productName)` - Create new alert
- `checkAndCreateAlert(product)` - Auto-check and create alerts
- `resolveAlert(alertId)` - Mark alert as resolved
- `getActiveAlerts()` - Fetch unresolved alerts
- `getInventoryStatus()` - Get dashboard overview

### inventory-router.js
Express router handling all inventory endpoints with auth middleware.

### Updated Orders Flow
When an order is created (`POST /api/orders`):
1. Order record is saved to database
2. For each item in order, `decrementStock()` is called
3. If stock falls below threshold or reaches 0, alert is created
4. Admin receives email notification (non-blocking)

## Frontend Components

### useInventoryHooks (use-inventory.ts)
React hooks for inventory management:
- `useProductInventory(productId)` - Get single product stock status
- `useInventoryStatus()` - Get dashboard overview
- `useInventoryAlerts()` - Manage alerts with refetch and resolve

### InventoryDashboard Component
Admin-facing component showing:
- KPI cards: Total/In-Stock/Low-Stock/Out-of-Stock counts
- Active alerts list with resolve buttons
- Real-time refresh capability

### Product Page Integration
- Displays stock status badge on product cards
- Shows "In Stock", "Low Stock (N units)", or "Out of Stock"
- Disables "Add to Cart" button when out of stock

### Admin Analytics Page
- New "Inventory Management" tab added to `/admin/analytics`
- Side-by-side with product analytics

## Configuration

### Environment Variables
```
VITE_ADMIN_EMAIL=mercythrive@gmail.com
PAYSTACK_WEBHOOK_SECRET=...
JWT_SECRET=dev_jwt_secret
EMAIL_FROM=noreply@9tothrive.com
```

### Email Service
Email notifications require nodemailer configuration:
- Uses Ethereal (test) by default
- Supports Gmail, SendGrid, or custom SMTP
- See `server/src/email.js` for configuration

### Stock Threshold
- Default minimum threshold: 5 units
- Per-product threshold via `minStockThreshold` field
- Configurable in Prisma schema and database

## Usage Example

### Create Order with Auto Stock Decrement
```javascript
// Frontend: POST /api/orders
{
  items: [
    { id: "p1", name: "Blazer", price: 129.99, quantity: 2 }
  ],
  total: 259.98,
  contact: { email: "customer@example.com", name: "John Doe" }
}

// Backend automatically:
// 1. Creates order record
// 2. Decrements Product p1 stock by 2
// 3. Checks if stock <= 5 or == 0
// 4. Creates alert if needed
// 5. Sends email to admin
```

### Admin Dashboard
1. Navigate to `/admin/analytics`
2. Click "Inventory Management" tab
3. View real-time KPI cards and active alerts
4. Click "Resolve" on alerts to dismiss them

## Testing

### Local Webhook Testing
```bash
cd server
npm run test-offline  # Includes inventory testing
```

### Manual Testing
```bash
# Check product inventory
curl http://localhost:4000/api/inventory/product/p1 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get all active alerts
curl http://localhost:4000/api/inventory/alerts \
  -H "Authorization: Bearer YOUR_TOKEN"

# Decrement stock (admin)
curl -X POST http://localhost:4000/api/inventory/product/p1/decrement \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 1}'
```

## Future Enhancements

- [ ] Inventory reorder automation (auto-purchase alerts)
- [ ] Stock history/audit trail
- [ ] Bulk inventory import/export
- [ ] Seasonal demand forecasting
- [ ] Supplier integration for auto-ordering
- [ ] Inventory analytics and trends
- [ ] SMS alerts for critical stock levels
- [ ] Warehouse location tracking (multi-location support)

## Notes

- Inventory alerts are created once per product per type (no duplicates)
- Stock decrement happens for all order types (guest and authenticated)
- Email notifications are non-blocking (order completes even if email fails)
- Product deletion automatically cascades to delete related inventory alerts
- Threshold can be customized per product via `minStockThreshold` field
