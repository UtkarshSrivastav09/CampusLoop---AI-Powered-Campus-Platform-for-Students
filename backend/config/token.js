import jwt from "jsonwebtoken"

export const getToken = async (userId) => {
  // Never log tokens — they are credentials.
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" })
}
