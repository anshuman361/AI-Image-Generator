import dotenv from "dotenv";
dotenv.config();
import express from "express";
import mongoose from "mongoose";
//import OpenAI from "openai";
import { config, uploader } from "cloudinary";
//import {config,uploader} from "cloudinary";
const app = express();
const PORT = 3000;
app.use(express.json());
//!Connect to mongodb
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((e) => console.log(e));

//!Gallery model
const gallerySchema = new mongoose.Schema(
  {
    prompt: String,
    url: String,
    public_id: String,
  },
  {
    timestamps: true,
  },
);
const Gallery = mongoose.model("Gallery", gallerySchema);

//!Configure openai
//const openai = new OpenAI({
//  apiKey: process.env.OPENAI_API_KEY,
//});

//!Cloudinary
config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

//!Route
app.post("/generate-image", async (req, res) => {
  const { prompt } = req.body;
  try {
    const imageResponse = await openai.images.generate({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1024x1024",
    });
    //save int db
    const imageCreated = await Gallery.create({
      prompt: imageResponse.data[0].revised_prompt,
      url: imageResponse.data[0].url,
      public_id: image.public_id,
    });
    res.json(imageCreated);
  } catch (error) {
    console.log(error);
    res.json({ message: "Error generating image" });
  }
});

//!List image routes
app.get("/images", async (req, res) => {
  try {
    const images = await Gallery.find();
    res.json(images);
  } catch (error) {
    res.json({ message: "Error fetching images" });
  }
});

app.listen(PORT, console.log("Server is running"));
