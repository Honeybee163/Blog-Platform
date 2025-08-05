import BlogPost from "../models/BlogPost.js";
import {BlogPostValidation} from "../vaidations/BlogValidation.js";
import User from "../models/User.js";
import {marked} from "marked";


//get all posts
export async function getAllPosts(req,res){
    try{
        let posts=await BlogPost.find();
        if(posts.length===0){
            res.status(404).json({message:"No posts found"});
        }
        res.status(200).json(posts);

    }catch(e){
        res.status(500).json(e);
    }
}


//create new post
export async function createPost(req, res) {
  try {
    const validation = BlogPostValidation.validate(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error.message });
    }

    const { title, content } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not found" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const html = marked(content);
    const post = await new BlogPost({ title, content, html, author: user._id }).save();

    res.status(201).json(post);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}


//get post by slug
export async function getPostBySlug(req,res){
    try{
        let post=await BlogPost.findOne({slug:req.params.slug});
        if(!post){
            res.status(404).json({message:"Post not found"});
        }
        res.status(200).json(post);
    }catch(e){
        res.status(500).json(e);
    }
}

//delete post
export async function deletePost(req, res) {
  try {
    const post = await BlogPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" }); // ✅ return added
    }

    await post.remove(); // ✅ await added
    res.status(200).json({ message: "Post deleted" });
    
  } catch (e) {
    res.status(500).json({ error: e.message }); // ✅ better error response
  }
}


// update post by id
export async function updatePost(req,res){
    try{
        let post=await BlogPost.findById(req.params.id);
        if(!post){
            res.status(404).json({message:"Post not found"});
        }
        let validation=BlogPostValidation.validate(req.body);
        if(validation.error){
            res.status(400).json(validation.error.message);
            return;
        }
        post.title=req.body.title;
        post.content=req.body.content;
        post.html=marked(req.body.content);
        post.save();
        res.status(200).json(post);
    }catch(e){    
        res.status(500).json(e);
    } 
}
