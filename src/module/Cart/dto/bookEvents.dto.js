import Joi from "joi";
import BaseDto from "../../../common/dto/baseDto.js";

class BookEvents extends BaseDto {
  static schema = Joi.object({
    name: Joi.string().required().lowercase().min(5).max(30),
    slotsBooked: Joi.number().required().min(1),
  });
}

export default BookEvents;
