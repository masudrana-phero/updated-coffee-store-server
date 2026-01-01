const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;

// MiddleWare are here 
app.use(cors());
app.use(express.json())


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.1dyad.mongodb.net/?appName=Cluster0`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const coffeesCollection = client.db("coffeeDB").collection("coffees");
    const usersCollection =  client.db("coffeeDB").collection("users");

    app.get("/coffees", async(req, res)=> {
        const query = coffeesCollection.find();
        const result = await query.toArray();
        res.send(result)
    })

    app.get("/coffees/:id", async(req, res)=>{
        const id = req.params.id;
        const query = {_id: new ObjectId(id)};
        const result = await coffeesCollection.findOne(query);
        res.send(result)

    })

    app.post("/coffees", async(req, res)=> {
        const coffeeData = req.body;
        const result = await coffeesCollection.insertOne(coffeeData);
        res.send(result)
    })

    app.put("/coffees/:id", async(req, res)=> {
        const id = req.params.id;
        const filter = {_id: new ObjectId(id)}
        const coffee = req.body;

        const updatedDoc = {
            $set:{
                 coffe_name : coffee.coffe_name,
                 photo_url : coffee.photo_url,
                 details : coffee.details,
                 price : coffee.price,
                 supplier: coffee.supplier,
                 quantity:coffee.quantity, 
                 taste : coffee.taste
            }
        }
        const result = await coffeesCollection.updateOne(filter, updatedDoc);
        res.send(result)
    })


    app.delete("/coffees/:id", async(req, res)=>{
        const id = req.params.id;
        const query = {_id: new ObjectId(id)};
        const result = await coffeesCollection.deleteOne(query);
        res.send(result)
    })


    // users collections 

      app.get("/users", async(req, res)=>{
        const cursor = usersCollection.find();
        const result = await cursor.toArray();
        res.send(result)
      })

      app.post("/users", async(req, res)=>{
        const user = req.body;
        const result = await usersCollection.insertOne(user);
        res.send(result)
      })

      app.patch("/users", async(req, res)=>{
        const email = (req.body.email);
        const query = {email: email}
        const updatedDoc = {
          $set: {
            email: email,
            lastSignInTime: req.body.lastSignInTime
          }
        }
        const result = await usersCollection.updateOne(query, updatedDoc);
        res.send(result)
      })

      app.delete("/users/:id", async(req, res)=>{
        const id = req.params.id;
        const query = {_id: new ObjectId(id)}
        const result = await usersCollection.deleteOne(query);
        res.send(result)
      })




    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res)=> {
    res.send("coffee server is getting warmer")
})

app.listen(port, ()=>{
    console.log(`coffee server is running on port : ${port}`);
})