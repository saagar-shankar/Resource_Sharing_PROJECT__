import Joi from "joi";
import BaseDto from "../../../common/dto/baseDto.js";
import { ROLES } from "../../../common/utils/constants.js";

class RegisterDto extends BaseDto {
  static schema = Joi.object({
    name: Joi.string().min(3).max(50).required().trim().messages({
      "any.required": "Name is required",
      "string.empty": "Name is required",
    }),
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
    role: Joi.string()
      .valid(...Object.values(ROLES))
      .optional(),
  });
}

export default RegisterDto;
