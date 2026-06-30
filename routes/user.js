const express = require('express')
const Router = express.Router();
const bcrypt = require('bcrypt');
const cloudinary = require('cloudinary').v2;
const jwt = require('jsonwebtoken');  // ✅ moved to top
require('dotenv').config();
const User = require('../models/User')
const mongoose = require('mongoose')

cloudinary.config({
   cloud_name: process.env.CLOUD_NAME,
   api_key: process.env.API_KEY,
   api_secret: process.env.API_SECRET   // ✅ removed JWT_SECRET from here
})

Router.post('/signup', async (req, res) => {
   try {
      const users = await User.find({ email: req.body.email })
      if (users.length > 0) {
         return res.status(500).json({
            error: 'email already registered'
         })
      }
      const hashCode = await bcrypt.hash(req.body.password, 10);
      const uploadedImage = await cloudinary.uploader.upload(req.files.logo.tempFilePath)

      const newUser = new User({
         _id: new mongoose.Types.ObjectId(),
         channelName: req.body.channelName,
         email: req.body.email,
         phone: req.body.phone,
         password: hashCode,
         logoUrl: uploadedImage.secure_url,
         logoId: uploadedImage.public_id
      })

      const user = await newUser.save()
      res.status(201).json({
         message: 'User registered successfully',
         userId: user._id,
         channelName: user.channelName
      })

   } catch (err) {
      console.log('ERROR:', err.message)
      res.status(500).json({ error: err.message })
   }
})

Router.post('/login', async (req, res) => {
   try {
      const users = await User.find({ email: req.body.email })

      if (users.length == 0) {
         return res.status(500).json({
            error: 'email is not registered'
         })
      }

      const isValid = await bcrypt.compare(req.body.password, users[0].password)

      if (!isValid) {
         return res.status(500).json({   // ✅ added return so it stops here
            error: "Invalid Password"
         })
      }

      const token = jwt.sign({
         _id: users[0]._id,
         channelName: users[0].channelName,
         email: users[0].email,
         phone: users[0].phone,
         logoId: users[0].logoId
      },
         process.env.JWT_SECRET,         // ✅ uses env variable
         { expiresIn: '365d' }
      )

      res.status(200).json({
         _id: users[0]._id,
         channelName: users[0].channelName,
         email: users[0].email,
         phone: users[0].phone,
         logoId: users[0].logoId,
         logourl: users[0].logoUrl,
         token: token,
         subscribers: users[0].subscribers,
         subscribedChannels: users[0].subscribedChannels
      })

   } catch (err) {
      console.log(err);
      res.status(500).json({ error: err.message })
   }
})

module.exports = Router