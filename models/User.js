const mongoose = require('mongoose')
const userSchema = new mongoose.Schema({
  channelName:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true
  },

  phone:{
    type:String,
    required:true
  },

  password:{
    type:String,
    required:true
  },

  logoUrl:{
    type:String,
    required:true
  },

  logoId:{
    type:String,
    required:true
  },

  subscribers:{
    type:Number,
    default:0
  },

  subscriberdBy:[{
    type:mongoose.Schema.Types.ObjectId ,
     ref:'User'
  }],

  SubscribedChannels:[{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User'
  }]
} , {timestamps:true})

module.exports = mongoose.model('User' , userSchema)