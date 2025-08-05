import { Schema, model } from "mongoose";
import slugify from "slugify";


const blogPostSchema = new Schema(
  {
    title: { type: String },
    slug: {    //generted from title
      type: String,
      unique: true,
     }, 
    
    content: { type: String },
    html: { type: String },
    author: { type: Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
  }
);

blogPostSchema.pre("save", async function (next) {
  if (!this.slug) {
    this.slug = slugify(this.title);
  }
  next();
});


const BlogPost = model("BlogPost", blogPostSchema);

export default BlogPost;
