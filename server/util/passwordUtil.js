import bcrypt from 'bcrypt';

const saltRounds = 14;

// sign up
export async function hashPassword(plainTextPassword) {
    const hash = await bcrypt.hash(plainTextPassword, saltRounds);
    return hash;
};

// sign in / log in
export async function comparePassword(plainTextPassword, hashedPassword) {
    const comparison = await bcrypt.compare(plainTextPassword, hashedPassword);
    return comparison;
};
