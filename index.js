const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.fbeug99.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const restaurantDB = client.db("restaurantDB");
    const productCollection = restaurantDB.collection("productsCollection");

    app.get("/product", async (req, res) => {
      const query = req.query.email ? { sellerEmail: req.query.email } : {};
      const result = await productCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/latest", async (req, res) => {
      const result = await productCollection
        .find({})
        .sort({ created_At: -1 })
        .limit(4)
        .toArray();

      res.send(result);
    });
    app.get("/product/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await productCollection.findOne(query);

      res.send(result);
    });
    app.post("/product", async (req, res) => {
      const newProduct = req.body; // <-- if frontend sends directly
      const productWithDate = { ...newProduct, created_At: new Date() };

      try {
        const result = await productCollection.insertOne(productWithDate);
        res.status(201).send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Failed to add product" });
      }
    });

    app.delete("/product/:id", async (req, res) => {
      const { id } = req.params;

      const result = await productCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });
  } finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir);

app.listen(port);
