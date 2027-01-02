const { getDefaultConfig } = require("expo/metro-config");
const passengerApi = require("./scripts/passenger-api.cjs");

const config = getDefaultConfig(__dirname);
const enhance = config.server.enhanceMiddleware;

config.server.enhanceMiddleware = (middleware, server) => {
  const metro = enhance ? enhance(middleware, server) : middleware;
  return (req, res, next) => {
    if (req.url.startsWith("/suz-api/")) return passengerApi(req, res);
    return metro(req, res, next);
  };
};

module.exports = config;
