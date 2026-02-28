import jwt from "jsonwebtoken";

export const generateToken = (userId: string) => {
  const accessToken = jwt.sign(
    { _id: userId },
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn: "10m" },
  );
  const refreshToken = jwt.sign(
    { _id: userId },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: "7d" },
  );

  return { accessToken, refreshToken };
};
