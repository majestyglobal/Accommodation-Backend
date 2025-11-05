import { randomUUID } from "crypto";

export const generateUUID = (): string => {
  const id = randomUUID();
  return id;
};
