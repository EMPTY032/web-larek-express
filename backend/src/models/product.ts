import { model, Schema } from "mongoose";
import path from "path";
import fs from "fs";

type TImage = { fileName: string; originalName: string };

interface IProduct {
  title: string;
  image: TImage;
  category: string;
  description: string;
  price?: number | null;
}

const imageSchema = new Schema<TImage>({
  fileName: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
});

const productSchema = new Schema<IProduct>({
  title: {
    type: String,
    minlength: 2,
    maxlength: 30,
    required: true,
    unique: true,
  },
  image: imageSchema,
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    default: null,
  },
});

productSchema.post("findOneAndDelete", async function (doc) {
  if (!doc) return;

  const file = path.basename(doc.image.fileName);
  const filePath = path.resolve(__dirname, "../../public/images", file);

  try {
    await fs.promises.unlink(filePath);
  } catch (e) {
    console.log("Файл не найден");
  }
});

export default model<IProduct>("product", productSchema);
