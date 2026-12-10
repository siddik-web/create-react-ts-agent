export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`Request to ${url} failed with status ${status}`);
    this.name = "HttpError";
  }
}

/**
 * Typed GET returning parsed JSON. Throws HttpError on non-2xx responses.
 * Pass an AbortSignal (e.g. from a useEffect cleanup) to cancel in-flight requests.
 *
 * Note: T is a compile-time assertion only. Validate untrusted responses at
 * runtime (e.g. with zod) before relying on their shape.
 */
export const fetchData = async <T>(url: string, signal?: AbortSignal): Promise<T> => {
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new HttpError(response.status, url);
  }
  return (await response.json()) as T;
};
