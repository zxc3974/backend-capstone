import Joi from "joi";

export const categorySchema = Joi.object({
  name: Joi.string().trim().max(100).required(),
  description: Joi.string().trim().max(500).allow("").default(""),
});
