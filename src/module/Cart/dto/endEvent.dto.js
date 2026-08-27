import Joi from "joi";
import BaseDto from "../../../common/dto/baseDto.js";
import { endService } from "../cart.service.js";

class EndEvent extends BaseDto {
  static schema = Joi.object({
    name: Joi.string().required().lowercase().min(5).max(25),
  });
}

export default EndEvent;
