import ApiError from "../utils/api.error.js";

const validateBody = (DtoClass) => {
  return (req, res, next) => {
    const { errors, value } = DtoClass.validate(req.body);
    if (errors) {
      throw ApiError.badRequest(errors.join("; "));
    }
    req.body = value;
    next();
  };
};

const validateParams = (DtoClass) => {
  return (req, res, next) => {
    const { errors, value } = DtoClass.validate(req.params);
    if (errors) {
      throw ApiError.badRequest(errors.join("; "));
    }
    req.params = value;
    next();
  };
};

const validateQuery = (DtoClass) => {
  return (req, res, next) => {
    const { errors, value } = DtoClass.validate(req.query);
    if (errors) {
      throw ApiError.badRequest(errors.join("; "));
    }
    req.query = value;
    next();
  };
};

export { validateBody, validateParams, validateQuery };
