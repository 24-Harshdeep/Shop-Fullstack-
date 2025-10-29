export const API_URL = "https://your-api-url.com/api"; // Base URL for API requests

export const PRODUCT_CATEGORIES = [
  "Fashion",
  "Handmade",
  "Accessories",
  "Footwear",
  "Jewelry",
];

export const PAYMENT_METHODS = [
  { id: "stripe", name: "Stripe" },
  { id: "paypal", name: "PayPal" },
];

export const ORDER_STATUS = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const DEFAULT_PROFILE_PICTURE = "/assets/default-profile.png"; // Default profile picture path

export const LOADING_MESSAGE = "Loading, please wait..."; // Default loading message

export const ERROR_MESSAGES = {
  NETWORK: "Network error, please try again later.",
  NOT_FOUND: "The requested resource was not found.",
  UNAUTHORIZED: "You are not authorized to perform this action.",
};