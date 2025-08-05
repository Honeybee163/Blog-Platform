import express from "express";
import {Auth} from "../middlewares/Auth.js";
import {getAllPosts,createPost,getPostBySlug,deletePost,updatePost} from "../controllers/BlogController.js";

let router = express.Router();



//get all posts for logged in user
router.get('/posts',Auth,getAllPosts)

//create new post (admin only)
router.post('/posts',Auth,createPost)

//get post by slug
router.get('/posts/:slug',getPostBySlug)

//delete post by id ()admin only)
router.delete('/posts/:id',Auth,deletePost)

//update post by id (admin only)
router.put('/posts/:id',Auth,updatePost)


export default router;