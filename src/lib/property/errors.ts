export class PropertyLookupError extends Error {
  status: number;
  code: "not_found" | "unavailable" | "unserved";
  state?: string;

  constructor(
    message: string,
    status: number,
    code: "not_found" | "unavailable" | "unserved",
    state?: string,
  ) {
    super(message);
    this.name = "PropertyLookupError";
    this.status = status;
    this.code = code;
    this.state = state;
  }
}
