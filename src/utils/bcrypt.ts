import bcrypt from "bcrypt";

const saltRound = process.env.SALT_ROUNDS || '10' ;

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, parseInt(saltRound));
};

export const comparePassword = async (
  candidatePassword: string,
  hashedPassword: string
): Promise<boolean> => {
  return await bcrypt.compare(candidatePassword, hashedPassword);
};