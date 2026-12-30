import * as Joi from 'joi';

export const envValidationSchema = Joi.object({

  PORT: Joi.number().default(3001),

  DATABASE_URL: Joi.string().required(),

  JWT_SECRET: Joi.string().required(),

  REDIS_HOST: Joi.string().required(),

  REDIS_PORT: Joi.number().required(),
});