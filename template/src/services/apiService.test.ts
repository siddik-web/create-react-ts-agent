import { fetchData, HttpError } from "./apiService";

afterEach(() => vi.unstubAllGlobals());

describe("fetchData", () => {
  it("returns parsed JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 1 }))));
    await expect(fetchData<{ id: number }>("/x")).resolves.toEqual({ id: 1 });
  });

  it("throws HttpError on non-2xx", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 404 })));
    await expect(fetchData("/x")).rejects.toBeInstanceOf(HttpError);
  });
});
