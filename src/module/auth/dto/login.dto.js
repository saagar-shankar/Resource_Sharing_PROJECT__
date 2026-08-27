import Joi from "joi";
import BaseDto from "../../../common/dto/baseDto.js";

class LoginDto extends BaseDto {
  static schema = Joi.object({
    email: Joi.string()
      .required()
      .lowercase()
      .email({ tlds: { allow: true } })
      .trim()
      .messages({
        "string.email": "Invalid email",
        "string.empty": "Email is required",
        "any.required": "Email is required",
      }),
    password: Joi.string().required().min(8).max(20).messages({
      "string.empty": "Password is required",
      "any.required": "Password is required",
    }),
  });
}

export default LoginDto;
