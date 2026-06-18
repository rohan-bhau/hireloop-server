const express = require("express");
const app = express();
const cors = require("cors")
const port = 5000;
require("dotenv").config();
app.use(cors())
app.use(express.json())
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");


app.get("/", (req, res) => {
  res.send("Hello World!");
});


const uri = process.env.MONGODB_URI;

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

    const database = client.db("hireloop_db");
    const jobCollection = database.collection("jobs");
    const companyCollection = database.collection("companies");
    const userCollection = database.collection("user");
    const applicationsCollection = database.collection("applications");
    const plansCollection = database.collection("plans");
    const subscriptionCollection = database.collection("subscriptions");

    app.get("/api/user", async (req, res) => {
      const cursor = userCollection.find().skip(5);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get(`/api/user/:id`, async (req, res) => {
      const id = req.params.id
           const query = { _id: new ObjectId(id) };
           const result = await userCollection.findOne(query);
           res.send(result);
    })

    app.get("/api/jobs", async (req, res) => {
      const query = {};
      if (req.query.companyId) {
        query.companyId = req.query.companyId;
      }
      if (req.query.status) {
        query.status = req.query.status;
      }

      const cursor = jobCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/api/jobs/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await jobCollection.findOne(query);
      res.send(result);
    });

    app.post("/api/jobs", async (req, res) => {
      const job = req.body;
      const newJob = {
        ...job,
        createdAt: new Date(),
      };
      const result = await jobCollection.insertOne(newJob);
      res.send(result);
    });

    //==========================================================================application related api's=====================================================================

    app.get("/api/applications", async (req, res) => {
      const query = {};
      if (req.query.applicantId) {
        query.applicantId = req.query.applicantId;
      }
      if (req.query.jobId) {
        query.jobId = req.query.jobId;
      }

      const cursor = applicationsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.post("/api/applications", async (req, res) => {
      const application = req.body;
      const newApplication = {
        ...application,
        appliedAt: new Date(),
      };
      const result = await applicationsCollection.insertOne(newApplication);
      res.send(result);
    });

    //====================================================================================plans related api's================================================================

    app.get("/api/plans", async (req, res) => {
      const query = {};
      if (req.query.plan_id) {
        query.id = req.query.plan_id;
      }
      const plan = await plansCollection.findOne(query);
      res.send(plan);
    });

    //===================================================================================subscription related api's============================================================
    app.post("/api/subscriptions", async (req, res) => {
      const data = req.body
      const subsInfo = {
        ...data,
        subscribedAt: new Date()
      }
      const result = await subscriptionCollection.insertOne(subsInfo);

      const filter = { email: data.email }
      const updateDocument = {
        $set: {
          plan: data.planId
        }
      }

      const updatedResult= await userCollection.updateOne(filter, updateDocument)

      res.send(updatedResult)
    });

    //=======================================================================================company related api's==========================================================

    app.get("/api/companies", async (req, res) => {
      const cursor = companyCollection.find()
      const result = await cursor.toArray();
      console.log("company data", result);
      res.send(result);
    });

    app.get("/api/my/companies", async (req, res) => {
      const query = {};
      if (req.query.recruiterId) {
        query.recruiterId = req.query.recruiterId;
      }
      const result = await companyCollection.findOne(query);
      console.log("my company:", result);
      res.send(result || {});
    });

    app.post("/api/companies", async (req, res) => {
      const company = req.body;
      const newCompany = {
        ...company,
        createdAt: new Date(),
      };
      const result = await companyCollection.insertOne(newCompany);
      res.send(result);
    });


    app.patch(`/api/companies/:id`, async (req, res) => {
      const id = req.params.id
      const updatedCompany=req.body
      const filter = { _id: new ObjectId(id) }
      
      const updatedDoc = {
        $set: {
          status: updatedCompany.status
        }
      }
      const result = await companyCollection.updateOne(filter, updatedDoc)
      res.send(result)
    })


    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
