import bcrypt from "bcryptjs";
import mongoose, { HydratedDocument, model, Schema } from "mongoose";
import UnauthorizedError from "../errors/unauthorized";

interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: string[];
}

type UserDocument = HydratedDocument<IUser>;

interface UserModel extends mongoose.Model<IUser> {
  findUserByCredentials: (
    email: string,
    password: string,
  ) => Promise<UserDocument>;
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    minlength: 2,
    maxlength: 30,
    default: "Ё-мое",
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, "Неверный формат email"],
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false,
  },
  tokens: [
    {
      type: String,
      select: false,
    },
  ],
});

userSchema.static(
  "findUserByCredentials",
  function (email: string, password: string) {
    return this.findOne({ email })
      .select("+password")
      .then((user: UserDocument | null) => {
        if (!user) {
          throw new UnauthorizedError("Неверная почта или пороль");
        }

        return bcrypt.compare(password, user.password).then((matched) => {
          if (!matched) {
            throw new UnauthorizedError("Неверная почта или пороль");
          }

          return user;
        });
      });
  },
);

export default model<IUser, UserModel>("user", userSchema);
