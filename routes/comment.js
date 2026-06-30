const express = require('express');
const mongoose = require('mongoose');
const Router = express.Router();
const Comment = require('../models/Comment');
const checkAuth = require('../middlewares/checkAuth');
const jwt = require('jsonwebtoken');

Router.post('/new-comment/:videoId', checkAuth, async (req, res) => {
  try {
    const verifiedUser = jwt.verify(
      req.headers.authorization.split(" ")[1],
      process.env.JWT_SECRET
    );

    const newComment = new Comment({
      videoId: req.body.videoId,
      user_id: verifiedUser._id,
      commentText: req.body.commentText
    });

    const savedComment = await newComment.save();

    res.status(200).json({ msg: "ok", comment: savedComment });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

Router.get('/:videoId', async (req, res) => {
  try {
    const comments = await Comment.find({ videoId: req.params.videoId })
      .populate('user_id', 'channelName logoUrl');

    res.status(200).json({ commentsList: comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// update comment
Router.put('/:commentId' , checkAuth , async(req , res)=>{
 try{


   const verifiedUser = jwt.verify(
      req.headers.authorization.split(" ")[1],
      process.env.JWT_SECRET
    );

    console.log(verifiedUser);

    const comment = await Comment.findById(req.params.commentId);
    console.log(comment);

    if(comment.user_id != verifiedUser._id){
      return res.status(500).json({
        error:'Invalid Usser'
      })
    }

    comment.commentText = req.body.commentText;
    const updatedComment = await comment.save()
    res.status(200).json({
      updatedComment:updatedComment
    })


    
 }catch(err){

 } 
})


// delete comment
Router.delete('/:commentId' , checkAuth , async(req , res)=>{
 try{


   const verifiedUser = jwt.verify(
      req.headers.authorization.split(" ")[1],
      process.env.JWT_SECRET
    );

    console.log(verifiedUser);

    const comment = await Comment.findById(req.params.commentId);
    console.log(comment);

    if(comment.user_id != verifiedUser._id){
      return res.status(500).json({
        error:'Invalid User'
      })
    }

    await Comment.findByIdAndDelete(req.params.commentId);
    res.status(200).json({
      deletedData:'Success'
    })

    
    
 }catch(err){

 } 
})

module.exports = Router;