const express = require('express');
const app = express();
const mongoose = require('mongoose');
require('dotenv').config();

// mongoose.connect(process.env.MONGO_URI)
// .then(() => console.log("Connected with database..."))
// .catch((err) => console.log(err));

// module.exports = app;

const userRoute = require('./routes/user');
const videoRoute = require('./routes/video');
const commentRoute = require('./routes/comment')

const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');

const connectwithDatabase = async()=>{
  
  try{
  
  const res = await mongoose.connect(process.env.MONGO_URI);

  console.log('connected with Database...');
  
  }
  catch(err){
  
  console.log(err)

  }
  }

  app.use(bodyParser.json())
  app.use(fileUpload({
    useTempFiles:true,
    tempFileDir:'/tmp'
  }));
  

  app.use('/user',userRoute)

  app.use('/video' , videoRoute)

  app.use('/comment' , commentRoute)
  
  connectwithDatabase()
  
  module.exports = app
  