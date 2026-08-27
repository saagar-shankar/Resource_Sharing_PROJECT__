import Joi from "joi";
import BaseDto from "../../../common/dto/baseDto.js";

class EventCreation extends BaseDto {
  static schema = Joi.object({
    name: Joi.string().required().lowercase().min(5).max(25),
    description: Joi.string().required().min(5).max(200),
    capacity: Joi.number().required().min(1),
    firstHourCost: Joi.number().required().min(1).max(999999),
    additionalHourCost: Joi.number().required().min(1).max(999999),
  });
}

export default EventCreation;
