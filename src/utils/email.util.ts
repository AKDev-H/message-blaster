import { z } from 'zod';

const emailAddress = z.email().max(254);

export function normalizeEmail(value: string): string {
    const email = value.trim().toLowerCase();
    if (!emailAddress.safeParse(email).success || email.indexOf('@') > 64) {
        throw new Error('Invalid email address');
    }
    return email;
}

export const MAX_COPY_RECIPIENTS = 50;

export function parseEmailList(value: string): string[] {
    const addresses: string[] = [];
    for (const part of value.split(/[\s,;]+/u)) {
        if (!part) continue;
        let email: string;
        try {
            email = normalizeEmail(part);
        } catch {
            throw new Error(`“${part.slice(0, 80)}” is not a valid email address`);
        }
        if (!addresses.includes(email)) addresses.push(email);
    }
    if (addresses.length > MAX_COPY_RECIPIENTS) throw new Error(`Use up to ${MAX_COPY_RECIPIENTS} addresses`);
    return addresses;
}

export function joinEmailList(addresses: readonly string[]): string {
    return addresses.join(', ');
}
