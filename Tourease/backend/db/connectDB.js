const mongoose = require('mongoose')
require('dotenv').config()

const connectDb = async() =>{
     try {
        console.log("MONGO_URI:", process.env.MONGO_URI)
        // We removed the useNewUrlParser and useUnifiedTopology lines here
        await mongoose.connect(process.env.MONGO_URI) 

        console.log("connected to mongoDB")
     } catch (err) {
        console.error('error connecting to mongodb :',err.message)
     }
}

module.exports = {connectDb};