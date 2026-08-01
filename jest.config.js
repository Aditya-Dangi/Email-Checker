module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/backend/src/tests"],
  collectCoverageFrom: [
    "backend/src/**/*.js",
    "!backend/src/tests/**",
    "!backend/src/server.js",
    "!backend/src/workers/**",
  ],
  coverageThresholds: {
    global: {
      branches: 75,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  coverageReporters: ["text", "lcov", "html"],
};
