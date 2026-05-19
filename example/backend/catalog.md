# Catalog Service

```yaml
schema:
  Products:
    id: "uuid"
    name: "string"
    price: "number"
    stock: "integer"
  Orders:
    id: "uuid"
    user_id: "uuid"
    total: "number"
```

```javascript
async function getProducts() {
    return [
        { id: 1, name: "AI Shirt", price: 25 },
        { id: 2, name: "Mark Sticker", price: 5 }
    ];
}
```
