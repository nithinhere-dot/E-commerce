const express = require("express");
const Database = require("better-sqlite3");
const cors = require("cors");


const app = express();

app.use(cors());

app.use(express.json());


const db= new Database("shop.db");
db.exec(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name Text,
    price INTEGER,
    category TEXT
)
    `);
db.exec(`CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    products_id INTEGER,
    qty INTEGER
    )`);

app.get("/cart",(req,res)=>{
    const rows=db.prepare(`
        SELECT cart_items.id,cart_items.qty,products.name,products.price,products.id as products_id
        FROM cart_items
        JOIN products ON cart_items.products_id=products.id`).all();
        res.json(rows);
});



app.post("/cart",(req,res)=>{
    const { products_id, qty } = req.body;
    const existing = db.prepare("SELECT * FROM cart_items WHERE products_id=?").get(products_id);

    if (existing){
        db.prepare("UPDATE cart_items SET qty=qty+? WHERE products_id=?").run(qty,products_id);
    }else{
        db.prepare("INSERT into cart_items (products_id,qty) VALUES (?,?)").run(products_id,qty);
    }

    res.json({ success:true});
})

app.put("/cart/:id", (req,res)=>{
    const {id} =req.params;
    const {delta} =req.body;


    const row = db.prepare("SELECT qty FROM cart_items WHERE id=?").get(id)
    const newQty = row.qty + delta;

    if(newQty <=0){
        db.prepare("DELETE FROM cart_items WHERE id=?").run(id);
    }else{
        db.prepare("UPDATE cart_items SET qty=? WHERE id=?").run(newQty,id);
    }

    res.json({success:true});
});

app.delete("/cart/:id", (req,res)=>{
    const { id } =req.params;
    db.prepare("DELETE FROM cart_items WHERE id=?").run(id);
    res.json({success:true});
});


const count=db.prepare("SELECT COUNT(*) AS c FROM products").get();

if(count.c===0){
    const insert=db.prepare(
        "INSERT INTO products (id,name,price,category) VALUES(?,?,?,?)"
    )
    insert.run(1,"Apple",40,"Fruit");
    insert.run(2,"Banana",20,"Fruit");
    insert.run(3,"Bread",55,"Bakery");
    insert.run(4,"Milk",30,"Dairy");
    insert.run(5,"Cheese",120,"Dairy");
    insert.run(6,"Croissant",60,"Bakery");
    insert.run(7,"Mango",90,"Fruit");
    insert.run(8,"Butter",70,"Dairy");
}



app.get("/products",(req,res)=>{
    const rows = db.prepare("SELECT * FROM products").all();
    res.json(rows);
});

app.listen(3000,()=>{
    console.log("Server running on port 3000");
})