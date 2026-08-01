const { GmailService } = require("../services/gmail.service");

describe("gmail service", () => {
  test("fetches and maps email metadata", async () => {
    const mockHttp = {
      get: jest
        .fn()
        .mockResolvedValueOnce({ data: { messages: [{ id: "1" }], nextPageToken: null } })
        .mockResolvedValueOnce({
          data: {
            payload: {
              headers: [
                { name: "Subject", value: "Hello" },
                { name: "From", value: "a@example.com" },
                { name: "Date", value: "Mon" },
              ],
            },
            snippet: "Preview",
          },
        }),
    };

    const service = new GmailService(mockHttp);
    const result = await service.fetchEmails("token", { maxResults: 10 });

    expect(result.count).toBe(1);
    expect(result.emails[0].subject).toBe("Hello");
    expect(result.emails[0].sender.emailAddress.address).toBe("a@example.com");
  });
});
