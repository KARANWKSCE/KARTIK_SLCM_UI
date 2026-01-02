// jest.config.js
module.exports = {
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": "babel-jest",
  },
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
  },
  setupFilesAfterEnv: ["<rootDir>/setup.jest.js"],
  transformIgnorePatterns: ["node_modules/(?!@toolz/allow-react?!axios)/"],
  moduleDirectories: ["node_modules", "src"],
  watchAll: false,
};
