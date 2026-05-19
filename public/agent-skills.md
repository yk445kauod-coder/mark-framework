# 🤖 Mark Agent Skills: How to Build Complex Systems

To build full applications with Mark, follow these structured intent patterns.

## 1. Defining the Soul (public/tree.md)
Always start by defining the application metadata and routing table.

\`\`\`yaml
name: "My Complex App"
routes:
  "/": "index"
  "/products": "products"
  "/cart": "cart"
\`\`\`

## 2. Defining Data & Logic (backend/*.md)
Define database schemas and server-side logic using YAML and JS.

\`\`\`yaml
schema:
  Products:
    id: "uuid"
    name: "string"
    price: "number"
\`\`\`

## 3. Defining UI & State (app/*.md)
Use custom components and local state.

\`\`\`yaml
state:
  cartCount: 0
  items: []
\`\`\`

<Component:Navbar title="My Store" />
<Component:Card title="Product List" />
<Component:Button label="Add to Cart" action="incrementCart" />

## 4. Design Consistency (public/design.md)
Define global theme rules.

\`\`\`yaml
theme:
  colors:
    primary: "#ff4400"
\`\`\`

---

## 🚀 Pro-Tip for AI Agents
Mark is **token-efficient**. You don't need to write repetitive boilerplate. Focus on the **Intent** and the **Data Model**. The compiler handles the rest.
