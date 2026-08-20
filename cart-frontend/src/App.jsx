
import { useEffect, useState } from "react";



export default function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const filtered = products.filter((p) => {
    const matchedSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchedCategory = category === "all" || p.category === category;
    return matchedSearch && matchedCategory;
  });
function loadCart() {
  fetch("http://127.0.0.1:3000/cart")
    .then((res) => res.json())
    .then((data) => setCart(data))
    .catch((err) => console.error("Failed to load cart:", err));
}

useEffect(() => {
  loadCart();
}, []);

function addToCart(product) {
  fetch("http://127.0.0.1:3000/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ products_id: product.id, qty: 1 }),
  })
    .then((res) => res.json())
    .then(() => {
      loadCart();
    })
    .catch((err) => console.error("Failed to add to cart:", err));

}

function removeItem(id) {
  fetch(`http://127.0.0.1:3000/cart/${id}`, { method: "DELETE" })
    .then(() => loadCart())
    .catch((err) => console.error("Failed to remove item:", err));
}


  function changeQty(id, delta) {
    fetch(`http://127.0.0.1:3000/cart/${id}`,{
      method:"PUT",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({delta}),
    })
    .then((res)=>res.json())
    .then(()=>{
      loadCart()
    })
    .catch((err) => console.error("Failed to update quantity:", err));
}
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  //fetching data from backend
  useEffect(()=>{
    fetch("http://localhost:3000/products")
    .then((res)=>res.json())
    .then((data)=>setProducts(data))
    .catch((err) => console.error("Failed to load products:", err));
  },[]);
  

  return (
    <div>
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <button onClick={() => setCategory("all")}>All</button>
      <button onClick={() => setCategory("fruit")}>Fruit</button>
      <button onClick={() => setCategory("bakery")}>Bakery</button>
      <button onClick={() => setCategory("dairy")}>Dairy</button>

      <br />
      <ul>
        {filtered.map((e) => (
          <div key={e.id} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <li >{e.name}</li>
            <button onClick={() => addToCart(e)}>Add to Cart</button>
            <button onClick={() => removeItem(e.id)}>Remove</button>
            <br />
          </div>
        ))}
      </ul>
      <h2>Cart</h2>
      {cart.length === 0 ? (
        <p>Cart is Empty</p>
      ) : (
        <div>
          <ul>
            {cart.map((item) => (
              <li key={item.id}>
                {item.name} - qty: {item.qty} - ${item.price * item.qty}
                <button onClick={() => changeQty(item.id, -1)}>-</button>
                <button onClick={() => changeQty(item.id, 1)}>+</button>
              </li>
            ))}
          </ul>
          <h3>Total={total}</h3>
          <button onClick={() => setCart([])}>Clear Cart</button>
        </div>
      )}
    </div>
  );
}
