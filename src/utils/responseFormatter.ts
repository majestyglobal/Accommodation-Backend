export function generateResponse(
  displayMessage: string,
  statusCode: number,
  status: string,
  data = {}
) {
  return {
    meta: {
      displayMessage,
      statusCode,
      status,
    },
    data,
  };
}

export function invalidArguments(displayMessage?: string) {
  return generateResponse(displayMessage || "Invalid Arguments", 400, "failed");
}

export function internalServerError(displayMessage?: string) {
  return generateResponse(
    displayMessage || "Internal server error",
    500,
    "failed"
  );
}
