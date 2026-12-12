'use client'
import Link from "next/link"
import {
  ArrowLeft,
  Clock,
  Pizza,
  Star,
  Tag,
  ShoppingCart,
  Heart,
  Flame,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"

// Mock Data (Replace with your actual data fetching)
const dealData = {
  id: "1",
  title: "Family Feast Friday",
  subtitle: "The ultimate weekend pizza party for 4 people!",
  image: "/deals/family-feast.jpg", // Replace with your actual image path
  rating: 4.8,
  reviews: 124,
  originalPrice: 45.99,
  discountedPrice: 24.99,
  discountPercent: 45,
  validity: "Valid until Sunday, 11:59 PM",
  timeLeft: "2 Days 14 Hours",
  description:
    "Craving a massive pizza night? Our Family Feast Deal gives you two large specialty pizzas, a side of garlic breadsticks, a 2-liter soda, and a box of our famous chocolate lava cakes. Perfect for sharing with family and friends!",
  includedItems: [
    { name: "2x Large Specialty Pizzas", icon: Pizza, qty: 2 },
    { name: "Garlic Breadsticks", icon: Pizza, qty: 1 },
    { name: "2L Premium Soda", icon: Pizza, qty: 1 },
    { name: "Chocolate Lava Cakes", icon: Pizza, qty: 4 },
  ],
  terms: [
    "Valid for dine-in and takeout only.",
    "Cannot be combined with other offers or coupons.",
    "Extra toppings will be charged separately.",
    "Available at all participating PizzaDash locations.",
  ],
}

export default function DealDetailsPage() {
    const hendleBuyButton = async() =>{
        const res = await fetch('http://localhost:5000/api/v1/orders/init',{
          method : 'POST',
          headers : {
            "Content-Type" : "application/json"
          },
          body : JSON.stringify(dealData)
        });
        const result = await res.json();
        if(result.url){
          window.location.href=result.url
        }
        console.log(result);
    }
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* 1. Breadcrumb & Back Button */}
        <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <Link href="/dashboard/user" className="hover:text-orange-600 transition-colors flex items-center gap-1">
            <ArrowLeft className="size-4" /> Back to Dashboard
          </Link>
          <span>/</span>
          <Link href="/dashboard/user/deals" className="hover:text-orange-600 transition-colors">
            Deals
          </Link>
          <span>/</span>
          <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate">
            {dealData.title}
          </span>
        </div>

        {/* 2. Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Visuals */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-zinc-200 dark:bg-zinc-800 shadow-xl">
              {/* Placeholder Image - Replace src with your actual image */}
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/20 dark:to-red-900/20">
                <Pizza className="size-32 text-orange-500/20" />
              </div>
              {/* <Image 
                src={dealData.image} 
                alt={dealData.title} 
                fill 
                className="object-cover"
                priority
              /> */}

              {/* Floating Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 px-3 py-1.5 text-sm font-bold shadow-lg">
                  <Flame className="size-3.5 mr-1" /> {dealData.discountPercent}% OFF
                </Badge>
                <Badge variant="secondary" className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur text-zinc-900 dark:text-zinc-100 border-0 shadow-md">
                  <Star className="size-3.5 mr-1 fill-yellow-400 text-yellow-400" /> {dealData.rating} ({dealData.reviews})
                </Badge>
              </div>

              {/* Wishlist Button */}
              <button className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur shadow-md hover:bg-white dark:hover:bg-zinc-800 transition-colors">
                <Heart className="size-5 text-zinc-600 dark:text-zinc-300 hover:text-red-500 transition-colors" />
              </button>
            </div>

            {/* Included Items Preview Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {dealData.includedItems.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-center"
                >
                  <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 mb-2">
                    <item.icon className="size-4" />
                  </div>
                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 line-clamp-2">
                    {item.name}
                  </p>
                  <span className="text-[10px] text-zinc-500 mt-1">x{item.qty}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="flex flex-col space-y-6">
            
            {/* Header Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400">
                  <Tag className="size-3 mr-1" /> Weekend Special
                </Badge>
                <span className="flex items-center text-xs font-medium text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">
                  <Clock className="size-3 mr-1" /> Ends in {dealData.timeLeft}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                {dealData.title}
              </h1>
              <p className="text-lg text-zinc-500 dark:text-zinc-400">
                {dealData.subtitle}
              </p>
            </div>

            <Separator className="bg-zinc-200 dark:bg-zinc-800" />

            {/* Price Section */}
            <div className="flex items-end gap-4">
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Deal Price</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">
                    ${dealData.discountedPrice}
                  </span>
                  <span className="text-xl text-zinc-400 line-through decoration-red-500/50">
                    ${dealData.originalPrice}
                  </span>
                </div>
              </div>
              <div className="ml-auto text-right">
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">You Save</p>
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-sm px-3 py-1">
                  ${(dealData.originalPrice - dealData.discountedPrice).toFixed(2)}
                </Badge>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">About this deal</h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dealData.description}
              </p>
            </div>

            {/* Validity & Terms */}
            <Card className="bg-zinc-100/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="size-5 text-orange-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Validity</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{dealData.validity}</p>
                  </div>
                </div>
                <Separator className="bg-zinc-200 dark:bg-zinc-800" />
                <div className="flex items-start gap-3">
                  <AlertCircle className="size-5 text-orange-500 mt-0.5 shrink-0" />
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Terms & Conditions</p>
                    <ul className="space-y-1.5">
                      {dealData.terms.map((term, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <CheckCircle2 className="size-3.5 text-green-500 mt-0.5 shrink-0" />
                          {term}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button 
                size="lg" 
                className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.02]"
                onClick={hendleBuyButton}
              >
                <ShoppingCart className="size-5 mr-2" /> Buy
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="h-12 px-6 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                <ShoppingCart className="size-5 mr-2" /> Add to Cart
              </Button>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}