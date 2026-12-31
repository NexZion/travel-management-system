export const JWT_REFRESH_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60;

export default () => ({
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
});
