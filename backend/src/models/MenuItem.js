import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    nameAr: { type: String, required: true },
    description: { type: String },
    descriptionAr: { type: String },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    category: {
      type: String,
      enum: ["burger", "pizza", "drinks", "desserts", "sides"],
      required: true,
    },
    available: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("MenuItem", menuItemSchema);
