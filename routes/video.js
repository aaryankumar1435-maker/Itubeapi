const express = require('express');
const Router = express.Router();

const checkAuth = require('../middlewares/checkAuth');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;

const Video = require('../models/Video');
const User = require('../models/User');
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET
});

Router.post('/upload', checkAuth, async (req, res) => {
    try {
        if (!req.files || !req.files.video || !req.files.thumbnail) {
            return res.status(400).json({
                message: "Video and thumbnail are required"
            });
        }

        const token = req.headers.authorization.split(" ")[1];

        const user = jwt.verify(
            token,
            process.env.JWT_SECRET   // ✅ fixed: was hardcoded 'sbs online classes 123'
        );
 
        
        const uploadedVideo = await cloudinary.uploader.upload(
            req.files.video.tempFilePath,
            { resource_type: "video" }
        );

        const uploadedThumbnail = await cloudinary.uploader.upload(
            req.files.thumbnail.tempFilePath
        );

        const newVideo = new Video({
            title: req.body.title,
            description: req.body.description,
            user_id: user._id,
            videourl: uploadedVideo.secure_url,
            videoId: uploadedVideo.public_id,
            thumbnailUrl: uploadedThumbnail.secure_url,
            thumbnailId: uploadedThumbnail.public_id,
            category: req.body.category,
            tags: req.body.tags
                ? req.body.tags.split(",").map(tag => tag.trim())
                : []
        });

        await newVideo.save();

        return res.status(201).json({
            message: "Video uploaded successfully",
            video: newVideo
        });

    } catch (err) {
        console.error("UPLOAD ERROR:", err);
        return res.status(500).json({ message: err.message });
    }
});


Router.put('/:videoId', checkAuth, async (req, res) => {
    try {
        const verifiedUser = jwt.verify(
            req.headers.authorization.split(" ")[1],
            process.env.JWT_SECRET
        );

        const video = await Video.findById(req.params.videoId);
        if (!video) {
            return res.status(404).json({ message: "Video not found" });
        }

        if (video.user_id.toString() !== verifiedUser._id.toString()) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        const updatedData = {
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            tags: req.body.tags
                ? req.body.tags.split(",").map(tag => tag.trim())
                : []
        };

        if (req.files && req.files.thumbnail) {
            await cloudinary.uploader.destroy(video.thumbnailId);
            const updatedThumbnail = await cloudinary.uploader.upload(
                req.files.thumbnail.tempFilePath
            );
            updatedData.thumbnailUrl = updatedThumbnail.secure_url;
            updatedData.thumbnailId  = updatedThumbnail.public_id;
        }

        const updatedVideoDetail = await Video.findByIdAndUpdate(
            req.params.videoId,
            updatedData,
            { new: true }
        );

        return res.status(200).json({ updateVideo: updatedVideoDetail });

    } catch (err) {
        console.error("UPDATE ERROR:", err);
        return res.status(500).json({ error: err.message });
    }
});

Router.delete('/:videoId' , checkAuth , async (req , res)=>{
    try {

        const verifiedUser = jwt.verify(
            req.headers.authorization.split(" ")[1],
            process.env.JWT_SECRET
        );
        console.log(verifiedUser);
        const video = await Video.findById(req.params.videoId);
        if (!video) {
            return res.status(404).json({ message: "Video not found" });
        }
        if (video.user_id.toString() === verifiedUser._id.toString()) {
            await cloudinary.uploader.destroy(video.videoId , {resource_type:'video'});
            await cloudinary.uploader.destroy(video.thumbnailId);
            const deletedResponse = await Video.findByIdAndDelete(req.params.videoId);
            return res.status(200).json({
                message: "Video deleted successfully",
                video: deletedResponse
            });
        }
        else{

            return res.status(403).json({
                error:'aapke aukad se bahar hai...'
            });
        }

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            error: err.message
        })

    }
})

// Likes Route
Router.put('/like/:videoId', checkAuth, async (req, res) => {
    try {
        const verifiedUser = jwt.verify(
            req.headers.authorization.split(" ")[1],
            process.env.JWT_SECRET
        );

        const video = await Video.findById(req.params.videoId);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Bug 3 fix: 500 → 400 for client-side error
        if (video.likedBy.includes(verifiedUser._id)) {
            return res.status(400).json({ error: 'Already liked' });
        }

        // Bug 1 fix: verifiedUser → verifiedUser._id
        if (video.dislikeBy.includes(verifiedUser._id)) {
            video.dislike -= 1;
            video.dislikeBy = video.dislikeBy.filter(
                id => id.toString() !== verifiedUser._id.toString()
            );
        }

        video.likes += 1;
        video.likedBy.push(verifiedUser._id);
        await video.save();

        return res.status(200).json({ msg: 'Liked successfully' });

    } catch (err) {
        console.error("LIKE ERROR:", err);
        // Bug 2 fix: res.status.json → res.status(500).json
        return res.status(500).json({ error: 'Error occurred in like route' });
    }
});

// dislike Route
Router.put('/dislike/:videoId', checkAuth, async (req, res) => {
    try {
        const verifiedUser = jwt.verify(
            req.headers.authorization.split(" ")[1],
            process.env.JWT_SECRET
        );

        const video = await Video.findById(req.params.videoId);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Bug 1 fix: was checking likedBy instead of dislikeBy
        // Bug 6 fix: 500 → 400
        if (video.dislikeBy.includes(verifiedUser._id)) {
            return res.status(400).json({ error: 'Already disliked' });
        }

        // Bug 2, 3, 4 fix: likeBy → likedBy, like → likes, verifiedUser → verifiedUser._id
        if (video.likedBy.includes(verifiedUser._id)) {
            video.likes -= 1;
            video.likedBy = video.likedBy.filter(
                id => id.toString() !== verifiedUser._id.toString()
            );
        }

        video.dislike += 1;
        video.dislikeBy.push(verifiedUser._id);
        await video.save();

        return res.status(200).json({ msg: 'Disliked successfully' });

    } catch (err) {
        console.error("DISLIKE ERROR:", err);
        // Bug 5 fix: res.status.json → res.status(500).json
        return res.status(500).json({ error: 'Error occurred in dislike route' });
    }
});

// Subscribe api 
Router.put('/subscribe/:userBId', checkAuth, async (req, res) => {
    try {
        const userA = jwt.verify(
            req.headers.authorization.split(" ")[1],
            process.env.JWT_SECRET
        );

        const userB = await User.findById(req.params.userBId);
        if (!userB) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Bug 1 fix: .include → .includes
        // Bug 4 fix: 500 → 400
        if (userB.subscribedBy.includes(userA._id)) {
            return res.status(400).json({ error: 'Already subscribed' });
        }

        // Bug 2 fix: subscribers is an array, not a counter
        userB.subscribers += 1;
        userB.subscribedBy.push(userA._id);
        await userB.save();

        const userAFullInformation = await User.findById(userA._id);
        // Bug 3 fix: user._id → userB._id
        userAFullInformation.subscribedChannels.push(userB._id);
        await userAFullInformation.save();

        return res.status(200).json({ msg: 'Subscribed successfully' });

    } catch (err) {
        console.error("SUBSCRIBE ERROR:", err);
        return res.status(500).json({ error: err.message });
    }
});

// unsubscribe api
Router.put('/unsubscribe/:userBId', checkAuth, async (req, res) => {
    try {
        const userA = jwt.verify(
            req.headers.authorization.split(" ")[1],
            process.env.JWT_SECRET
        );

        const userB = await User.findById(req.params.userBId);
        if (!userB) {
            return res.status(404).json({ error: 'User not found' });
        }

        const isSubscribed = userB.subscribedBy.some(id => id.toString() === userA._id);

        if (isSubscribed) {
            userB.subscribers -= 1;
            userB.subscribedBy = userB.subscribedBy.filter(userId => userId.toString() !== userA._id);
            await userB.save();

            const userAFullInformation = await User.findById(userA._id);
            userAFullInformation.subscribedChannels = userAFullInformation.subscribedChannels.filter(
                userId => userId.toString() !== userB._id.toString()
            );
            await userAFullInformation.save();

            return res.status(200).json({ msg: 'Unsubscribed' });
        } else {
            return res.status(400).json({ error: 'You are not subscribed to this channel' });
        }

    } catch (err) {
        console.error("UNSUBSCRIBE ERROR:", err);
        return res.status(500).json({ error: err.message });
    }
});

// views api
Router.put('/views/:videoId' , async (req , res) =>{
    try {

     const video = await Video.findById(req.params.videoId);
     console.log(video)
     video.views += 1;
     await video.save();
     res.status(200).json({
        msg:'ok'
     })

        
    } catch (err) {
        
        res.status(500).json({
            error:err
        })
    }
})

module.exports = Router;