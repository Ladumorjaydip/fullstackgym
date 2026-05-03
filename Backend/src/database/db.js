const mongoose = require("mongoose");
const mongoURL = process.env.MONGO_URI || "mongodb://localhost:27017/gymDB";

mongoose.connect(mongoURL)
.then(()=>{
    // Don't log the full URI — it may contain credentials
    const dbName = mongoose.connection.db?.databaseName || "gymDB";
    console.log("DB Connected Successfully to " + dbName);
}).catch((err)=>{
    console.log("DB Connection Failed: ", err.message);
})