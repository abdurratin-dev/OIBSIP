/**
 * Pizza module — Business logic for pizza catalog and ingredient retrieval.
 * References inventory items by ID for ingredient data.
 * Does NOT manage stock levels — that is the inventory module's responsibility.
 */

import { PizzaVariety } from "./pizza.model.js";
import { AppError } from "../../shared/errors/index.js";

/**
 * Create a new pizza variety (admin only).
 */
export async function createPizzaService(data: {
  name: string;
  description?: string;
  category: string;
  price: number;
  isAvailable?: boolean;
}): Promise<{
  id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}> {
  const existing = await PizzaVariety.findOne({ name: data.name }).lean();
  if (existing) {
    throw new AppError(
      "Pizza with this name already exists",
      409,
      "DUPLICATE_PIZZA",
    );
  }

  const pizza = new PizzaVariety({
    name: data.name.trim(),
    description: data.description?.trim(),
    userId: data.userId,
    category: data.category.trim(),
    price: data.price,
    isAvailable: data.isAvailable ?? true,
  });

  const saved = await pizza.save();

  return {
    id: saved._id.toString(),
    name: saved.name,
    description: saved.description,
    category: saved.category,
    price: saved.price,
    isAvailable: saved.isAvailable,
    createdAt: saved.createdAt,
    updatedAt: saved.updatedAt,
  };
}

/**
 * List all available pizza varieties.
 */
export async function listPizzaVarietiesService() {
  // const pipline = [
  //   {$project : {name : 1,
  //     category : 1,
  //     createdAt : 1
  //   }},
  //   {$sort : {createdAt : -1}},
  //   {$limit : 2},
  //   {$skip : 1}
  // ];
  const pipline = [
    // {
    //   $group: {
    //     _id: "$category",
    //     totalPizza: { $sum: 1 },
    //     userCount: { $addToSet: "$userId" },
    //   },
    // },
    // {
    //   $project: {
    //     totalPizza: 1,
    //     userCount: { $size: "$userCount" },
    //   },
    // },
    {
      $addFields: {
        userObjectId: {
          $toObjectId: "$userId",
        },
      },
    },
    {
      $lookup: {
        from: "user",
        localField: "userObjectId",
        foreignField: "_id",
        as: "user",
      },
    },
  ];
  const varieties = await PizzaVariety.aggregate(pipline).sort({ name: 1 });
  return varieties;
}

/**
 * Get a single pizza variety by ID.
 */
export async function getPizzaVarietyByIdService(id: string): Promise<{
  id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
} | null> {
  const variety = await PizzaVariety.findById(id).lean();
  if (!variety) {
    return null;
  }
  return {
    id: variety._id.toString(),
    name: variety.name,
    description: variety.description,
    category: variety.category,
    price: variety.price,
    isAvailable: variety.isAvailable,
    createdAt: variety.createdAt,
    updatedAt: variety.updatedAt,
  };
}
