// These ten files call a live Fetch API (see test/apiClients.config.ts), so they need an API that
// serves the /v3/ routes and an instance on the new data model. They run only when
// FETCH_LIVE_TESTS=1 (`npm run test:live`). `npm test`, and the publish workflow, run the rest.
const liveTests = [
    "getContentItem",
    "getContentList",
    "getGallery",
    "getPage",
    "getPageByPath",
    "getSitemapFlat",
    "getSitemapNested",
    "getSyncContentItems",
    "getSyncPageItems",
    "getUrlRedirections",
];

const runLive = process.env.FETCH_LIVE_TESTS === "1";

module.exports = {
    preset: "ts-jest",
    testEnvironment: "node",
    testMatch: ["<rootDir>/test/**/*.tests.ts"],
    testPathIgnorePatterns: [
        "/node_modules/",
        ...(runLive ? [] : liveTests.map((name) => `/test/${name}\\.tests\\.ts$`)),
    ],
};
