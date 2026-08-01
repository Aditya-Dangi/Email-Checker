const { parseAndValidateAiResponse } = require("../utils/parser");

describe("AI parser", () => {
  test("parses fenced JSON", () => {
    const raw = "```json\n[{\"title\":\"A\",\"summary\":\"This summary has enough length to pass schema validation safely.\",\"priority\":\"P2\",\"score\":60,\"date\":\"today\"}]\n```";
    const result = parseAndValidateAiResponse(raw);

    expect(result).toHaveLength(1);
    expect(result[0].priority).toBe("P2");
  });

  test("throws on invalid JSON", () => {
    expect(() => parseAndValidateAiResponse("not-json")).toThrow();
  });
});
