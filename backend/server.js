const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()

const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const errormiddleware = require("./middleware/errorhandlingmiddleware");
const limiter= require("./middleware/ratelimitmiddleware");
const app = express()
const allowedorigin=[
    "http://localhost:5173",
    "https://group-projects-eta.vercel.app"
]
const corsOperaton={
    origin:function(origin,callback){
        if(!origin){
            return callback(null,true)
        }
        if(allowedorigin.includes(origin)){
            callback(null,true);
        }else{
            callback(new Error("Not allowed by cors"))
        }
    },
    methods:["GET","POST","PUT","DELETE","PATCH"],
allowedHeaders:["Content-type","Authorization"]

}

app.use(cors(corsOperaton))
app.use(express.json())
app.use(limiter)
app.use("/api/users",limiter, userRoutes);
app.use("/api/users", limiter,authRoutes);
app.use(errormiddleware);
const startServer = async () => {
    try {
        await connectDB();

        app.listen(5001, () => {
            console.log("Server is running on port 5001");
        });

    } catch (error) {
        console.log("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

startServer();